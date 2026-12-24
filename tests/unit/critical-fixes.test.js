import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'bun:test';
import * as fsp from 'node:fs/promises';
import * as path from 'node:path';

import { BunHTTPServer } from '../../core/bun-runtime.js';
import { MiddlewareManager } from '../../core/middleware.js';
import { SESSION_COOKIE_NAME, isValidSessionId } from '../../core/request-identity.js';
import { SessionStore, sessionStore } from '../../core/session-store.js';
import { cors } from '../../core/server/middleware.js';
import {
  createRateLimiter,
  getClientKey,
  resetRateLimitStore,
} from '../../core/server/rate-limit.js';
import { isServableStaticPath, resolveWithin } from '../../core/server/static-guard.js';

const TEST_DIR = './test-critical-fixes';

function cookieFrom(response) {
  const header = response.headers.get('Set-Cookie') || '';
  const match = header.match(new RegExp(`${SESSION_COOKIE_NAME}=([^;]+)`));
  return match ? match[1] : null;
}

describe('static file guard', () => {
  it('refuses secrets, databases, keys and server code', () => {
    for (const p of [
      '/.env',
      '/.env.local',
      '/%2eenv',
      '/.git/config',
      '/app.db',
      '/afriCode.db',
      '/key.pem',
      '/id_rsa',
      '/migrations/001.sql',
      '/migrations/seed.js',
      '/node_modules/x/index.js',
      '/africode.config.js',
      '/server.js',
      '/package.json',
      '/bun.lock',
      '/pages/api/users.js',
      '/src/pages/api/users.js',
      '/../etc/passwd',
      '/styles/%00.css',
    ]) {
      expect(isServableStaticPath(p)).toBe(false);
    }
  });

  it('allows ordinary browser assets', () => {
    for (const p of [
      '/styles/main.css',
      '/components/button.js',
      '/scripts/main.js',
      '/images/logo.svg',
      '/fonts/inter.woff2',
      '/index.html',
      '/manifest.json',
    ]) {
      expect(isServableStaticPath(p)).toBe(true);
    }
  });

  it('never resolves outside the served root', () => {
    const root = path.resolve('/srv/app');
    expect(resolveWithin(root, '/styles/main.css')).toBe(path.join(root, 'styles/main.css'));
    expect(resolveWithin(root, '/../../etc/passwd')).toBe(path.join(root, 'etc/passwd'));
    expect(resolveWithin(root, '/%2e%2e/%2e%2e/etc/passwd')).toBe(path.join(root, 'etc/passwd'));
    expect(resolveWithin(root, '/%E0%A4%A')).toBeNull();
  });
});

describe('runtime sessions', () => {
  beforeAll(async () => {
    await fsp.mkdir(path.join(TEST_DIR, 'pages', 'api'), { recursive: true });
    await fsp.mkdir(path.join(TEST_DIR, 'public'), { recursive: true });
    await fsp.writeFile(
      path.join(TEST_DIR, 'pages', 'api', 'count.js'),
      'export function GET(ctx) { ctx.state.hits = (ctx.state.hits || 0) + 1; return { hits: ctx.state.hits, sid: ctx.sessionId }; }'
    );
    await fsp.writeFile(path.join(TEST_DIR, 'public', 'app.css'), 'body{}');
    await fsp.writeFile(path.join(TEST_DIR, 'public', '.env'), 'SECRET=1');
  });

  afterAll(async () => {
    await fsp.rm(TEST_DIR, { recursive: true, force: true });
  });

  beforeEach(() => {
    sessionStore.clear();
  });

  it('gives each new visitor their own session', async () => {
    const server = new BunHTTPServer({ projectRoot: TEST_DIR, configPath: false });

    const a = await server.handleRequest(new Request('http://localhost/api/count'));
    const b = await server.handleRequest(new Request('http://localhost/api/count'));
    const sidA = cookieFrom(a);
    const sidB = cookieFrom(b);

    expect(isValidSessionId(sidA)).toBe(true);
    expect(isValidSessionId(sidB)).toBe(true);
    expect(sidA).not.toBe(sidB);
    expect((await a.json()).hits).toBe(1);
    expect((await b.json()).hits).toBe(1);
  });

  it('keeps a returning visitor on their session without re-sending the cookie', async () => {
    const server = new BunHTTPServer({ projectRoot: TEST_DIR, configPath: false });

    const first = await server.handleRequest(new Request('http://localhost/api/count'));
    const sid = cookieFrom(first);
    const second = await server.handleRequest(
      new Request('http://localhost/api/count', {
        headers: { Cookie: `${SESSION_COOKIE_NAME}=${sid}` },
      })
    );

    expect((await second.json()).hits).toBe(2);
    expect(second.headers.get('Set-Cookie')).toBeNull();
  });

  it('replaces ids it did not issue instead of adopting them', async () => {
    const server = new BunHTTPServer({ projectRoot: TEST_DIR, configPath: false });

    for (const forged of ['null', 'admin', '123e4567-e89b-12d3-a456-426614174000']) {
      const res = await server.handleRequest(
        new Request('http://localhost/api/count', {
          headers: { Cookie: `${SESSION_COOKIE_NAME}=${forged}` },
        })
      );
      const sid = cookieFrom(res);
      expect(sid).not.toBe(forged);
      expect(isValidSessionId(sid)).toBe(true);
    }
  });

  it('marks the cookie Secure over HTTPS', async () => {
    const server = new BunHTTPServer({ projectRoot: TEST_DIR, configPath: false });
    const res = await server.handleRequest(new Request('https://example.com/api/count'));
    expect(res.headers.get('Set-Cookie')).toContain('Secure');
    expect(res.headers.get('Set-Cookie')).toContain('HttpOnly');
  });

  it('serves /public assets without creating sessions, and refuses dotfiles', async () => {
    const server = new BunHTTPServer({ projectRoot: TEST_DIR, configPath: false });

    const css = await server.handleRequest(new Request('http://localhost/public/app.css'));
    expect(css.status).toBe(200);
    expect(css.headers.get('Content-Type')).toContain('text/css');
    expect(css.headers.get('Set-Cookie')).toBeNull();
    expect(sessionStore.sessions.size).toBe(0);

    const env = await server.handleRequest(new Request('http://localhost/public/.env'));
    expect(env.status).toBe(404);
  });
});

describe('session store limits', () => {
  it('drops sessions idle past the timeout', () => {
    let now = 1_000_000;
    const store = new SessionStore({ idleTimeoutMs: 1000, now: () => now });
    store.get('a');
    expect(store.has('a')).toBe(true);
    now += 1001;
    expect(store.has('a')).toBe(false);
  });

  it('evicts the least recently seen session at capacity', () => {
    const store = new SessionStore({ maxSessions: 2 });
    store.get('a');
    store.get('b');
    store.get('a'); // a is now the most recent
    store.get('c');
    expect(store.has('a')).toBe(true);
    expect(store.has('b')).toBe(false);
    expect(store.has('c')).toBe(true);
  });
});

describe('middleware pipeline concurrency', () => {
  it('runs overlapping requests independently', async () => {
    const manager = new MiddlewareManager();
    manager.use(async (ctx) => {
      await Bun.sleep(5);
      return { context: { seen: ctx.id } };
    }, 'slow');

    const contexts = [1, 2, 3, 4].map((id) => ({ id }));
    const results = await Promise.all(contexts.map((ctx) => manager.run(ctx)));

    expect(results).toEqual([null, null, null, null]);
    expect(contexts.map((c) => c.seen)).toEqual([1, 2, 3, 4]);
  });
});

describe('cors', () => {
  async function runCors(options, origin) {
    const response = new Response('ok');
    await cors(options)(
      new Request('http://api.local/x', { headers: origin ? { Origin: origin } : {} }),
      response,
      async () => {}
    );
    return response;
  }

  it("sends a literal '*' instead of echoing the caller's origin", async () => {
    const res = await runCors({ origin: '*' }, 'https://evil.example');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it("refuses origin '*' with credentials", () => {
    expect(() => cors({ origin: '*', credentials: true })).toThrow();
  });

  it('echoes only listed origins and varies on Origin', async () => {
    const allowed = await runCors(
      { origin: ['https://app.example'], credentials: true },
      'https://app.example'
    );
    expect(allowed.headers.get('Access-Control-Allow-Origin')).toBe('https://app.example');
    expect(allowed.headers.get('Access-Control-Allow-Credentials')).toBe('true');
    expect(allowed.headers.get('Vary')).toContain('Origin');

    const denied = await runCors(
      { origin: ['https://app.example'], credentials: true },
      'https://evil.example'
    );
    expect(denied.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });
});

describe('rate limiter client key', () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  const spoofed = (ip) =>
    new Request('http://localhost/api/login', { headers: { 'X-Forwarded-For': ip } });
  const fakeServer = { requestIP: () => ({ address: '203.0.113.7' }) };

  it('ignores X-Forwarded-For unless trustProxy is set', () => {
    expect(getClientKey(spoofed('1.1.1.1'), { server: fakeServer })).toBe('203.0.113.7');
    expect(getClientKey(spoofed('1.1.1.1'), { trustProxy: true, server: fakeServer })).toBe(
      '1.1.1.1'
    );
  });

  it('believes only the entries its own proxies added', () => {
    // The visitor sent "1.1.1.1"; the proxy added the real address after it
    const forged = spoofed('1.1.1.1, 198.51.100.9');
    expect(getClientKey(forged, { trustProxy: true, server: fakeServer })).toBe('198.51.100.9');
    const twoProxies = spoofed('1.1.1.1, 198.51.100.9, 10.0.0.2');
    expect(getClientKey(twoProxies, { trustProxy: 2, server: fakeServer })).toBe('198.51.100.9');
  });

  it('counts one IPv6 customer once', () => {
    const from = (address) =>
      getClientKey(spoofed(''), { server: { requestIP: () => ({ address }) } });
    expect(from('2001:db8:0:1::5')).toBe('2001:db8:0:1::/64');
    expect(from('2001:0db8:0000:0001:ffff:1:2:3')).toBe('2001:db8:0:1::/64');
    expect(from('2001:db8:0:2::5')).toBe('2001:db8:0:2::/64');
    expect(from('::ffff:203.0.113.7')).toBe('203.0.113.7');
  });

  it('cannot be bypassed by rotating forwarding headers', () => {
    const limiter = createRateLimiter({ maxRequests: 2, windowMs: 60000 });
    limiter(spoofed('1.1.1.1'), fakeServer);
    limiter(spoofed('2.2.2.2'), fakeServer);
    const { response } = limiter(spoofed('3.3.3.3'), fakeServer);
    expect(response?.status).toBe(429);
  });
});
