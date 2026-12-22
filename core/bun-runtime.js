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
import { MiddlewareManager, loggerMiddleware } from './middleware.js';
import { EnhancedHMRMiddleware } from './enhanced-hmr.js';
import { Database as BunSQLiteDatabase } from 'bun:sqlite';
import { existsSync } from 'fs';
import { extname, resolve } from 'path';
import { pathToFileURL } from 'url';

export const BUN_CONFIG = {
  startupTimeout: 5000,
  memoryLimit: '1gb',
  gcStrategy: 'generational',
  threadPoolSize: 4,
};

export class BunHTTPServer {
  constructor(options = {}) {
    this.projectRoot = resolve(options.projectRoot || process.cwd());
    this.explicitPagesDir = Boolean(options.pagesDir);
    this.explicitPort = options.port !== undefined;
    this.configPath =
      options.configPath === false
        ? null
        : resolve(this.projectRoot, options.configPath || 'africode.config.js');
    this.config = options.config || {};
    this.configLoaded = Boolean(options.config || options.configPath === false);
    this.middleware = new MiddlewareManager();
    this.configMiddlewareRegistered = false;
    this.port = options.port || this.config.server?.port || 3000;
    this.server = null;

    if (
      !this.configLoaded &&
      !this.explicitPagesDir &&
      this.configPath &&
      existsSync(this.configPath)
    ) {
      this.pagesDir = null;
      this.router = null;
    } else {
      this.configureRouter(options.pagesDir || this.config.directories?.pages || 'pages');
    }
  }

  configureRouter(pagesDir) {
    const absolutePagesDir = resolve(this.projectRoot, pagesDir || 'pages');
    this.pagesDir = absolutePagesDir;
    this.router = new FileSystemRouter(absolutePagesDir);
  }

  async loadProjectConfig() {
    if (this.configLoaded) {
      this.registerConfigMiddleware();
      return this.config;
    }

    this.configLoaded = true;

    if (!this.configPath || !existsSync(this.configPath)) {
      this.registerConfigMiddleware();
      return this.config;
    }

    const moduleUrl = pathToFileURL(this.configPath).href + '?t=' + Date.now();
    const projectConfigModule = await import(moduleUrl);
    const projectConfig = projectConfigModule.default || projectConfigModule.config || {};
    this.config = { ...projectConfig, ...this.config };

    if (!this.explicitPort && this.config.server?.port) {
      this.port = Number(this.config.server.port) || this.port;
    }

    if (!this.explicitPagesDir) {
      this.configureRouter(this.config.directories?.pages || this.config.pagesDir || 'pages');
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

  async start() {
    await this.loadProjectConfig();

    // Register middlewares
    this.middleware.use(loggerMiddleware());

    this.server = Bun.serve({
      port: this.port,

      fetch: async (req) => {
        try {
          return await this.handleRequest(req);
        } catch (err) {
          console.error('Server Error:', err);

          return new Response('Internal Server Error', {
            status: 500,
          });
        }
      },
    });

    console.log('AfriCode running on http://localhost:' + this.port);
  }

  async handleRequest(req) {
    await this.loadProjectConfig();

    const url = new URL(req.url);
    const pathname = url.pathname;

    if (pathname.startsWith('/public/')) {
      return this.serveStatic(pathname);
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
      secure: url.protocol === 'https:',
    };

    let context = {
      req,
      url,
      method: req.method,
      headers: req.headers,
      json: () => req.json(),
      text: () => req.text(),
      formData: () => req.formData(),
      arrayBuffer: () => req.arrayBuffer(),
      pathname,
      params: {},
      config: this.config,
      projectRoot: this.projectRoot,
      sessionId,
      state: session,
      actions,
      sessionStore,
    };

    const mwResult = await this.middleware.run(context);
    if (mwResult) {
      return this.attachSessionCookie(mwResult, sessionCookie);
    }

    const route = this.router.resolve(pathname);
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
        const html = await Bun.file(route.filePath).text();
        const response = new Response(html, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
        return this.attachSessionCookie(response, sessionCookie);
      }

      const moduleUrl = pathToFileURL(route.filePath).href + '?t=' + Date.now();
      const pageModule = await import(moduleUrl);

      if (route.isApi) {
        const method = req.method.toUpperCase();
        const handler = pageModule[method];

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
      if (!handler) {
        throw new Error('No default export in page');
      }

      const result = await handler(context);
      const response = this.normalizeResponse(result);
      return this.attachSessionCookie(response, sessionCookie);
    } catch (err) {
      console.error('Route Error:', err);
      return this.attachSessionCookie(new Response('Route Error', { status: 500 }), sessionCookie);
    }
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

    if (response.headers.has('Set-Cookie')) {
      response.headers.append('Set-Cookie', cookie);
    } else {
      response.headers.set('Set-Cookie', cookie);
    }

    return response;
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
  constructor(dbPath = './afriCode.db') {
    this.db = new BunSQLiteDatabase(dbPath, { create: true });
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
    return this.db.transaction(callback)();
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
    database: config.database ? new BunDatabase(config.database.path) : null,
    monitor: new PerformanceMonitor(),
    hotReload: config.hotReload ? new HotReloadEngine(config.hotReload) : null,
  };

  runtime.monitor.startCollection();

  if (runtime.hotReload && runtime.server) {
    await runtime.hotReload.initialize(runtime.server);
  }

  return runtime;
}
