/**
 * Bun-Native Runtime Engine
 * Phase 1: Runtime Stability - Clean and predictable server
 *
 * @module core/bun-runtime
 */

import { FileSystemRouter } from './router.js';
import { RawHtml } from './html.js';
import {
  createSessionId,
  getRequestIdentity,
  isValidSessionId,
  SESSION_COOKIE_NAME,
} from './request-identity.js';
import { sessionStore } from './session-store.js';
import { contentTypeFor, isServableStaticPath, resolveWithin } from './server/static-guard.js';
import { actions } from './actions.js';
import { MiddlewareManager } from './middleware.js';
import { createLogger } from './logging.js';
import { renderPage } from './server/render.js';
import { resolveProjectAsset } from './server/static.js';
import {
  applyHeaders,
  createApiRateLimiter,
  crossOriginCheck,
  isHttpsRequest,
  securityHeadersFor,
} from './server/security.js';
import { EnhancedHMRMiddleware } from './enhanced-hmr.js';
import {
  configureDatabase,
  openDatabase,
  resolveDatabasePath,
  runInTransaction,
} from './database.js';
import { configureAuth } from './server/auth/settings.js';
import { existsSync } from 'fs';
import { extname, resolve } from 'path';
import { pathToFileURL } from 'url';

export const BUN_CONFIG = {
  startupTimeout: 5000,
  memoryLimit: '1gb',
  gcStrategy: 'generational',
  threadPoolSize: 4,
};

/** Set a header, copying the response first if its headers are immutable. */
function withHeader(response, name, value) {
  try {
    response.headers.set(name, value);
    return response;
  } catch {
    const copy = new Response(response.body, response);
    copy.headers.set(name, value);
    return copy;
  }
}

const HEALTH_PATHS = { live: '/healthz', ready: '/readyz' };
const DEFAULT_MAX_BODY_BYTES = 10 * 1024 * 1024;
const REQUEST_ID_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;

/**
 * The AfriCode HTTP server: one request pipeline for `africode dev`,
 * `africode start` and programmatic use.
 *
 * Every route handler receives the same request context, whichever command
 * started the server. The context is request-shaped (`method`, `headers`,
 * `url`, `json()`, `text()`, `formData()`), so `export async function
 * POST(request) { await request.json() }` works, and it also carries `params`,
 * `query`, `state`, `sessionId`, `requestId`, `config` and the raw `req`.
 */
export class BunHTTPServer {
  /**
   * @param {object} [options]
   * @param {string} [options.projectRoot] - Project directory (default: cwd)
   * @param {string} [options.pagesDir] - Pages directory, relative to projectRoot
   * @param {number} [options.port] - Port (default: config.server.port, then 3000)
   * @param {string} [options.hostname] - Interface to bind (default: config.server.host, then 0.0.0.0)
   * @param {boolean} [options.dev] - Development mode: reload routes and modules per request, show error details
   * @param {object|false} [options.config] - Inline config; skips africode.config.js
   * @param {string|false} [options.configPath] - Config file path, or false for none
   * @param {ReturnType<typeof createLogger>} [options.logger] - Structured logger
   */
  constructor(options = {}) {
    this.projectRoot = resolve(options.projectRoot || process.cwd());
    this.dev = Boolean(options.dev);
    this.explicitPagesDir = Boolean(options.pagesDir);
    this.explicitPort = options.port !== undefined;
    this.explicitHostname = options.hostname !== undefined;
    this.configPath =
      options.configPath === false
        ? null
        : resolve(this.projectRoot, options.configPath || 'africode.config.js');
    this.config = options.config || {};
    this.configLoaded = Boolean(options.config || options.configPath === false);
    if (this.configLoaded) {
      this.configureAccounts();
    }
    this.middleware = new MiddlewareManager();
    this.configMiddlewareRegistered = false;
    this.port = Number(options.port ?? this.config.server?.port ?? 3000);
    this.hostname = options.hostname || this.config.server?.host || '0.0.0.0';
    this.logger = options.logger || createLogger({ format: this.dev ? 'pretty' : undefined });
    this.server = null;
    this.shuttingDown = false;
    this.inFlight = 0;

    if (
      !this.configLoaded &&
      !this.explicitPagesDir &&
      this.configPath &&
      existsSync(this.configPath)
    ) {
      this.pagesDir = null;
      this.router = null;
    } else {
      this.configureRouter(
        options.pagesDir || this.config.directories?.pages || this.defaultPagesDir()
      );
    }
  }

  /** src/pages for scaffolded projects, pages/ otherwise. */
  defaultPagesDir() {
    return existsSync(resolve(this.projectRoot, 'src/pages')) ? 'src/pages' : 'pages';
  }

  configureRouter(pagesDir) {
    const absolutePagesDir = resolve(this.projectRoot, pagesDir || 'pages');
    this.pagesDir = absolutePagesDir;
    this.router = new FileSystemRouter(absolutePagesDir);
  }

  configureAccounts() {
    configureDatabase(this.config.database, { root: this.projectRoot });
    configureAuth(this.config.auth, {
      dev: this.dev,
      trustProxy: this.config.security?.trustProxy,
    });
  }

  async loadProjectConfig() {
    if (this.configLoaded) {
      this.registerConfigMiddleware();
      return this.config;
    }

    this.configLoaded = true;
    this.configureAccounts();

    if (!this.configPath || !existsSync(this.configPath)) {
      this.registerConfigMiddleware();
      return this.config;
    }

    const moduleUrl = pathToFileURL(this.configPath).href + '?t=' + Date.now();
    const projectConfigModule = await import(moduleUrl);
    const projectConfig = projectConfigModule.default || projectConfigModule.config || {};
    this.config = { ...projectConfig, ...this.config };
    this.configureAccounts();

    if (!this.explicitPort && this.config.server?.port) {
      this.port = Number(this.config.server.port) || this.port;
    }

    if (!this.explicitHostname && this.config.server?.host) {
      this.hostname = this.config.server.host;
    }

    if (!this.explicitPagesDir) {
      this.configureRouter(
        this.config.directories?.pages || this.config.pagesDir || this.defaultPagesDir()
      );
    }

    this.registerConfigMiddleware();

    return this.config;
  }

  getConfigMiddlewareList() {
    const sources = [this.config.middleware, this.config.middlewares, this.config.interceptors];

    return sources
      .flatMap((source) => {
        if (!source) {
          return [];
        }

        return Array.isArray(source) ? source : [source];
      })
      .filter(Boolean);
  }

  registerConfigMiddleware() {
    if (this.configMiddlewareRegistered) {
      return;
    }

    const middlewares = this.getConfigMiddlewareList();
    for (const middleware of middlewares) {
      this.middleware.use(middleware);
    }

    this.configMiddlewareRegistered = true;
  }

  /**
   * Start listening.
   * @param {{ handleSignals?: boolean, shutdownTimeoutMs?: number }} [options]
   *   handleSignals: stop gracefully on SIGTERM/SIGINT, then exit
   */
  async start(options = {}) {
    await this.loadProjectConfig();

    this.server = Bun.serve({
      port: this.port,
      hostname: this.hostname,
      maxRequestBodySize: Number(this.config.server?.maxRequestBodySize) || DEFAULT_MAX_BODY_BYTES,
      fetch: (req, server) => this.fetch(req, server),
      error: (err) => {
        this.logger.error('unhandled server error', { err });
        return new Response('Internal Server Error', { status: 500 });
      },
    });
    this.port = this.server.port;

    if (options.handleSignals) {
      this.installSignalHandlers(options);
    }

    this.logger.info('server started', {
      url: `http://${this.hostname === '0.0.0.0' ? 'localhost' : this.hostname}:${this.port}`,
      bun: Bun.version,
      mode: this.dev ? 'development' : 'production',
    });

    return this.server;
  }

  /**
   * Stop accepting connections and let in-flight requests finish.
   * /readyz reports 503 from the moment this is called, so a load balancer
   * stops routing new traffic here before the listener closes.
   *
   * @param {{ timeoutMs?: number }} [options]
   */
  async stop({ timeoutMs = 10000 } = {}) {
    if (!this.server || this.shuttingDown) {
      return;
    }
    this.shuttingDown = true;
    this.logger.info('shutting down', { inFlight: this.inFlight });

    const drained = this.server.stop(false);
    const timedOut = await Promise.race([
      Promise.resolve(drained).then(() => false),
      Bun.sleep(timeoutMs).then(() => true),
    ]);
    if (timedOut) {
      this.logger.warn('shutdown timed out; closing open connections', { inFlight: this.inFlight });
      await this.server.stop(true);
    }
    this.server = null;
    const { closeConnections } = await import('./sql.js');
    await closeConnections();
    this.logger.info('server stopped');
  }

  installSignalHandlers({ shutdownTimeoutMs } = {}) {
    const onSignal = async (signal) => {
      this.logger.info('signal received', { signal });
      await this.stop({ timeoutMs: shutdownTimeoutMs });
      process.exit(0);
    };
    process.once('SIGTERM', onSignal);
    process.once('SIGINT', onSignal);
  }

  /**
   * Bun.serve fetch handler: request id, access log and a last-resort error
   * boundary around handleRequest.
   */
  async fetch(req, server = null) {
    const started = performance.now();
    const incomingId = req.headers.get('x-request-id');
    const requestId =
      incomingId && REQUEST_ID_PATTERN.test(incomingId) ? incomingId : crypto.randomUUID();
    const pathname = new URL(req.url).pathname;

    this.inFlight++;
    let response;
    try {
      response = await this.handleRequest(req, server, requestId);
    } catch (err) {
      this.logger.error('request failed', { requestId, method: req.method, path: pathname, err });
      response = this.errorResponse(err, requestId);
    } finally {
      this.inFlight--;
    }

    response = withHeader(response, 'X-Request-Id', requestId);

    const isProbe = pathname === HEALTH_PATHS.live || pathname === HEALTH_PATHS.ready;
    this.logger[isProbe ? 'debug' : 'info']('request', {
      requestId,
      method: req.method,
      path: pathname,
      status: response.status,
      durationMs: Math.round((performance.now() - started) * 100) / 100,
    });

    return response;
  }

  /**
   * Route one request. Usable directly in tests: `await server.handleRequest(new Request(url))`.
   *
   * @param {Request} req
   * @param {object|null} [server] - The Bun server, for `server.requestIP(req)`
   * @param {string} [requestId]
   */
  async handleRequest(req, server = null, requestId = crypto.randomUUID()) {
    await this.loadProjectConfig();
    const security = this.config.security || {};
    const https = isHttpsRequest(req, { trustProxy: security.trustProxy });
    const response = await this.routeRequest(req, server, requestId, https);
    return applyHeaders(response, securityHeadersFor(security, { https }));
  }

  async routeRequest(req, server, requestId, https) {
    const url = new URL(req.url);
    const pathname = url.pathname;
    const security = this.config.security || {};

    const health = this.healthResponse(pathname);
    if (health) {
      return health;
    }

    // Rate limiting needs the client address, which only a live Bun server
    // provides (or a trusted proxy header); direct handleRequest() calls skip it.
    if (pathname.startsWith('/api/') && server) {
      this.apiRateLimiter ??= createApiRateLimiter(security, { dev: this.dev }) || false;
      if (this.apiRateLimiter) {
        const { response: limited } = this.apiRateLimiter(req, server);
        if (limited) {
          return limited;
        }
      }
    }

    if (security.crossOriginProtection !== false) {
      const blocked = crossOriginCheck(req, {
        allowedOrigins: security.crossOriginProtection?.allowedOrigins,
      });
      if (blocked) {
        return blocked;
      }
    }

    if (pathname.startsWith('/public/')) {
      return this.serveStatic(pathname);
    }

    if (this.dev) {
      // Pick up pages added or removed since the last request
      this.configureRouter(this.pagesDir);
    }

    let route = this.router.resolve(pathname);

    if (!route) {
      // Assets are served before any session is created for them
      const asset = await this.serveProjectAsset(pathname);
      if (asset) {
        return asset;
      }
      route = this.resolveRootIndex(pathname);
    }

    // Built-in /api/auth/* endpoints (register, login, logout, me, refresh) are
    // opt-in, and a project's own route of the same path takes precedence.
    if (!route && this.config.auth?.endpoints === true && pathname.startsWith('/api/auth/')) {
      const { handleAuthRequest } = await import('./server/auth-endpoints.js');
      const authResponse = await handleAuthRequest(req, pathname, server);
      if (authResponse) {
        return authResponse;
      }
    }

    // Each visitor gets their own state session. Only ids this process issued
    // and still holds are honoured, so a client cannot pick or share an id.
    const cookieSessionId = getRequestIdentity(req);
    const isKnownSession = isValidSessionId(cookieSessionId) && sessionStore.has(cookieSessionId);
    const sessionId = isKnownSession ? cookieSessionId : createSessionId();
    const session = sessionStore.get(sessionId);
    const sessionCookie = {
      id: sessionId,
      isNew: !isKnownSession,
      secure: https,
    };

    let context = {
      req,
      request: req,
      url,
      method: req.method,
      headers: req.headers,
      json: () => req.json(),
      text: () => req.text(),
      formData: () => req.formData(),
      arrayBuffer: () => req.arrayBuffer(),
      pathname,
      query: url.searchParams,
      params: {},
      config: this.config,
      projectRoot: this.projectRoot,
      requestId,
      server,
      logger: this.logger.child({ requestId }),
      sessionId,
      state: session,
      actions,
      sessionStore,
    };

    const mwResult = await this.middleware.run(context);
    if (mwResult) {
      return this.attachSessionCookie(mwResult, sessionCookie);
    }

    if (!route) {
      return this.attachSessionCookie(new Response('Not Found', { status: 404 }), sessionCookie);
    }

    try {
      context = {
        ...context,
        params: route.params || {},
        route: {
          pathname,
          filePath: route.filePath,
          isApi: route.isApi,
          isDynamic: route.isDynamic,
          params: route.params || {},
        },
      };

      if (!route.isApi && extname(route.filePath) === '.html') {
        return this.attachSessionCookie(await renderPage(route.filePath), sessionCookie);
      }

      const pageModule = await this.importRoute(route.filePath);

      if (route.isApi) {
        const method = req.method.toUpperCase();
        const handler =
          (typeof pageModule[method] === 'function' && pageModule[method]) ||
          (method === 'HEAD' && typeof pageModule.GET === 'function' && pageModule.GET) ||
          (typeof pageModule.default === 'function' && pageModule.default);

        if (!handler) {
          const allowedMethods = this.getAllowedMethods(pageModule);
          return this.attachSessionCookie(
            new Response('Method Not Allowed', {
              status: 405,
              headers: {
                Allow: allowedMethods.join(', '),
              },
            }),
            sessionCookie
          );
        }

        const result = await handler(context);
        const response = this.normalizeResponse(result);
        return this.attachSessionCookie(response, sessionCookie);
      }

      const handler = pageModule.default;
      if (typeof handler !== 'function') {
        throw new Error(`Page ${route.filePath} has no default export function`);
      }

      // Pages may export a loader; its result reaches the page as `data`
      const data =
        typeof pageModule.loader === 'function' ? await pageModule.loader(context) : undefined;
      const result = await handler(data === undefined ? context : { ...context, data });
      const response = this.normalizeResponse(result);
      return this.attachSessionCookie(response, sessionCookie);
    } catch (err) {
      // requireUser() and requirePermission() throw answers meant for the visitor
      if (err?.expose === true && typeof err.toResponse === 'function') {
        const loginPage = this.config.auth?.pages?.login;
        const answer =
          err.statusCode === 401 && loginPage && !route.isApi
            ? new Response(null, { status: 303, headers: { Location: loginPage } })
            : err.toResponse();
        return this.attachSessionCookie(answer, sessionCookie);
      }
      context.logger.error('route error', { path: pathname, err });
      return this.attachSessionCookie(this.errorResponse(err, requestId), sessionCookie);
    }
  }

  /** Liveness and readiness probes, unless disabled with config.server.healthCheck = false. */
  healthResponse(pathname) {
    if (this.config.server?.healthCheck === false) {
      return null;
    }
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
    if (pathname === HEALTH_PATHS.live) {
      return new Response(JSON.stringify({ status: 'ok' }), { headers });
    }
    if (pathname === HEALTH_PATHS.ready) {
      const ready = !this.shuttingDown;
      return new Response(JSON.stringify({ status: ready ? 'ready' : 'shutting_down' }), {
        status: ready ? 200 : 503,
        headers,
      });
    }
    return null;
  }

  /** A project with index.html at its root (no pages/index) still serves it at /. */
  resolveRootIndex(pathname) {
    if (pathname !== '/' && pathname !== '/index') {
      return null;
    }
    const candidate = resolve(this.projectRoot, 'index.html');
    return existsSync(candidate)
      ? { filePath: candidate, isApi: false, params: {}, isDynamic: false }
      : null;
  }

  /**
   * Import a route module. In dev the route file is evicted from Bun's module
   * cache first, so an edit applies on the next request (a `?t=` query string
   * does not bust Bun's ESM cache). Production imports each route once.
   */
  async importRoute(filePath) {
    if (this.dev) {
      delete require.cache[filePath];
    }
    return import(pathToFileURL(filePath).href);
  }

  errorResponse(err, requestId) {
    if (this.dev) {
      return new Response(`${err?.stack || err}\n\nrequest id: ${requestId}`, {
        status: 500,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
    // Production never returns error details; the request id ties the
    // response to the logged stack trace.
    return new Response(JSON.stringify({ error: 'Internal Server Error', requestId }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async serveProjectAsset(pathname) {
    const asset = await resolveProjectAsset(pathname, { projectRoot: this.projectRoot });
    if (!asset) {
      return null;
    }
    if (pathname.endsWith('.html')) {
      return renderPage(asset.file.name);
    }
    const headers = { 'Content-Type': contentTypeFor(pathname) };
    if (!this.dev) {
      headers['Cache-Control'] = 'public, max-age=3600';
    }
    if (asset.source === 'node_modules') {
      headers['Access-Control-Allow-Origin'] = '*';
    }
    return new Response(asset.file, { headers });
  }

  getAllowedMethods(pageModule) {
    const methodNames = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'];
    return methodNames.filter((method) => typeof pageModule[method] === 'function');
  }

  attachSessionCookie(response, sessionCookie) {
    // Returning visitors already hold the cookie; only new sessions need one.
    if (!sessionCookie?.isNew) {
      return response;
    }

    const cookie =
      SESSION_COOKIE_NAME +
      '=' +
      sessionCookie.id +
      '; Path=/; HttpOnly; SameSite=Strict' +
      (sessionCookie.secure ? '; Secure' : '');

    try {
      response.headers.append('Set-Cookie', cookie);
      return response;
    } catch {
      // Response.redirect() and fetched responses have immutable headers
      const copy = new Response(response.body, response);
      copy.headers.append('Set-Cookie', cookie);
      return copy;
    }
  }

  normalizeResponse(result) {
    // ✅ Already a Response
    if (result instanceof Response) {
      return result;
    }

    // ✅ RawHtml (PRIMARY)
    if (result instanceof RawHtml) {
      return new Response(result.toString(), {
        headers: { 'Content-Type': 'text/html' },
      });
    }

    // ✅ String fallback
    if (typeof result === 'string') {
      return new Response(result, {
        headers: { 'Content-Type': 'text/html' },
      });
    }

    if (result && typeof result === 'object') {
      return new Response(JSON.stringify(result), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ❌ Invalid return type
    console.error('Invalid render output:', result);

    return new Response('Invalid response type', { status: 500 });
  }

  async serveStatic(pathname) {
    // Dotfiles, non-asset types and anything escaping the project are refused.
    const filePath = isServableStaticPath(pathname)
      ? resolveWithin(this.projectRoot, pathname)
      : null;
    if (!filePath) {
      return new Response('Not Found', { status: 404 });
    }

    try {
      const file = Bun.file(filePath);

      if (!(await file.exists())) {
        return new Response('Not Found', { status: 404 });
      }

      return new Response(file, { headers: { 'Content-Type': contentTypeFor(pathname) } });
    } catch (err) {
      console.error('Static Error:', err);
      return new Response('Static File Error', { status: 500 });
    }
  }
}

export class HotReloadEngine extends EnhancedHMRMiddleware {}

export class BunDatabase {
  /** @param {string} [dbPath] - Default: ./afriCode.db if it exists (the old default), else the project database */
  constructor(dbPath = existsSync('./afriCode.db') ? './afriCode.db' : resolveDatabasePath()) {
    this.db = openDatabase(dbPath);
  }

  query(sql, params = []) {
    return this.db.query(sql).all(...params);
  }

  get(sql, params = []) {
    return this.db.query(sql).get(...params);
  }

  run(sql, params = []) {
    return this.db.query(sql).run(...params);
  }

  transaction(callback) {
    return runInTransaction(this.db, callback);
  }

  close() {
    this.db.close();
  }
}

export class PerformanceMonitor {
  constructor() {
    this.metrics = {
      startupTime: 0,
      requestCount: 0,
      averageResponseTime: 0,
      memoryUsage: 0,
      activeConnections: 0,
    };
    this.requestTimes = [];
    this.startTime = performance.now();
  }

  recordRequest(duration) {
    this.requestTimes.push(duration);

    if (this.requestTimes.length > 1000) {
      this.requestTimes.shift();
    }

    this.metrics.requestCount++;
    this.metrics.averageResponseTime =
      this.requestTimes.reduce((a, b) => a + b, 0) / this.requestTimes.length;
  }

  updateMemoryUsage() {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      this.metrics.memoryUsage = process.memoryUsage().heapUsed;
    }
  }

  getMetrics() {
    this.updateMemoryUsage();
    return { ...this.metrics };
  }

  startCollection(interval = 5000) {
    setInterval(() => {
      this.updateMemoryUsage();
    }, interval);
  }
}

export async function initBunRuntime(config = {}) {
  const runtime = {
    server: new BunHTTPServer(config.server),
    database: config.database
      ? new BunDatabase(config.database.path || config.database.connection?.filename)
      : null,
    monitor: new PerformanceMonitor(),
    hotReload: config.hotReload ? new HotReloadEngine(config.hotReload) : null,
  };

  runtime.monitor.startCollection();

  if (runtime.hotReload && runtime.server) {
    await runtime.hotReload.initialize(runtime.server);
  }

  return runtime;
}
