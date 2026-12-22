import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'bun:test';
import * as fsp from 'node:fs/promises';
import * as path from 'node:path';
// tests/setup.js stubs globalThis.fetch; the rate-limit test needs real HTTP
import { fetch as httpFetch } from 'bun';

import { BunHTTPServer } from '../../core/bun-runtime.js';
import { createLogger } from '../../core/logging.js';
import { resetRateLimitStore } from '../../core/server/rate-limit.js';
import { BASELINE_CSP, crossOriginCheck } from '../../core/server/security.js';

const TEST_DIR = path.resolve('./test-security-defaults');
const quiet = createLogger({ write: () => {} });

function makeServer(config = {}, options = {}) {
  return new BunHTTPServer({ projectRoot: TEST_DIR, config, logger: quiet, ...options });
}

beforeAll(async () => {
  await fsp.mkdir(path.join(TEST_DIR, 'pages', 'api'), { recursive: true });
  await fsp.writeFile(path.join(TEST_DIR, 'pages', 'index.html'), '<h1>Home</h1>');
  await fsp.writeFile(
    path.join(TEST_DIR, 'pages', 'api', 'transfer.js'),
    'export function GET() { return { ok: true }; }\nexport function POST() { return { moved: true }; }'
  );
  await fsp.writeFile(
    path.join(TEST_DIR, 'pages', 'api', 'framed.js'),
    'export function GET() { return new Response("x", { headers: { "X-Frame-Options": "DENY" } }); }'
  );
});

afterAll(async () => {
  await fsp.rm(TEST_DIR, { recursive: true, force: true });
});

describe('security headers', () => {
  it('are sent on pages by default', async () => {
    const res = await makeServer().handleRequest(new Request('http://localhost/'));
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
    expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(res.headers.get('Content-Security-Policy')).toBe(BASELINE_CSP);
  });

  it('add HSTS only over HTTPS, including through a trusted proxy', async () => {
    const plain = await makeServer().handleRequest(new Request('http://localhost/'));
    expect(plain.headers.get('Strict-Transport-Security')).toBeNull();

    const tls = await makeServer().handleRequest(new Request('https://example.com/'));
    expect(tls.headers.get('Strict-Transport-Security')).toContain('max-age=');

    const proxied = new Request('http://internal/', { headers: { 'X-Forwarded-Proto': 'https' } });
    expect(
      (await makeServer().handleRequest(proxied)).headers.get('Strict-Transport-Security')
    ).toBeNull();
    expect(
      (await makeServer({ security: { trustProxy: true } }).handleRequest(proxied)).headers.get(
        'Strict-Transport-Security'
      )
    ).toContain('max-age=');
  });

  it("never override a route's own header", async () => {
    const res = await makeServer().handleRequest(new Request('http://localhost/api/framed'));
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
  });

  it('can be customised or turned off', async () => {
    const custom = await makeServer({
      security: {
        contentSecurityPolicy: "default-src 'self'",
        headers: { 'X-Frame-Options': false, 'X-Custom': 'yes' },
      },
    }).handleRequest(new Request('http://localhost/'));
    expect(custom.headers.get('Content-Security-Policy')).toBe("default-src 'self'");
    expect(custom.headers.get('X-Frame-Options')).toBeNull();
    expect(custom.headers.get('X-Custom')).toBe('yes');

    const off = await makeServer({ security: { headers: false } }).handleRequest(
      new Request('http://localhost/')
    );
    expect(off.headers.get('X-Content-Type-Options')).toBeNull();
  });
});

describe('cross-origin protection', () => {
  const post = (headers) =>
    new Request('http://shop.example/api/transfer', { method: 'POST', headers, body: '{}' });

  it('blocks a cross-site browser POST', async () => {
    const res = await makeServer().handleRequest(
      post({ 'Sec-Fetch-Site': 'cross-site', Origin: 'https://evil.example' })
    );
    expect(res.status).toBe(403);
  });

  it('blocks a mismatched Origin from browsers without Sec-Fetch-Site', async () => {
    const res = await makeServer().handleRequest(post({ Origin: 'https://evil.example' }));
    expect(res.status).toBe(403);
  });

  it('allows same-origin browser requests', async () => {
    const fetchSite = await makeServer().handleRequest(post({ 'Sec-Fetch-Site': 'same-origin' }));
    expect(fetchSite.status).toBe(200);
    const originOnly = await makeServer().handleRequest(
      post({ Origin: 'http://shop.example', Host: 'shop.example' })
    );
    expect(originOnly.status).toBe(200);
  });

  it('allows non-browser clients such as webhooks', async () => {
    const res = await makeServer().handleRequest(post({ 'Content-Type': 'application/json' }));
    expect(res.status).toBe(200);
  });

  it('allows listed origins and safe methods', async () => {
    const listed = await makeServer({
      security: { crossOriginProtection: { allowedOrigins: ['https://admin.example'] } },
    }).handleRequest(post({ 'Sec-Fetch-Site': 'cross-site', Origin: 'https://admin.example' }));
    expect(listed.status).toBe(200);

    expect(
      crossOriginCheck(new Request('http://a/', { headers: { 'Sec-Fetch-Site': 'cross-site' } }))
    ).toBeNull();
  });

  it('can be turned off', async () => {
    const res = await makeServer({ security: { crossOriginProtection: false } }).handleRequest(
      post({ 'Sec-Fetch-Site': 'cross-site', Origin: 'https://evil.example' })
    );
    expect(res.status).toBe(200);
  });
});

describe('API rate limiting', () => {
  beforeEach(() => resetRateLimitStore());

  it('limits API requests per client on a running server', async () => {
    const server = makeServer(
      { security: { rateLimit: { maxRequests: 2, windowMs: 60000 } } },
      { port: 0, hostname: '127.0.0.1' }
    );
    await server.start();
    const base = `http://127.0.0.1:${server.port}`;
    try {
      expect((await httpFetch(`${base}/api/transfer`)).status).toBe(200);
      expect((await httpFetch(`${base}/api/transfer`)).status).toBe(200);
      const limited = await httpFetch(`${base}/api/transfer`);
      expect(limited.status).toBe(429);
      expect(limited.headers.get('Retry-After')).toBeTruthy();
      // Pages and health checks are not rate limited
      expect((await httpFetch(`${base}/healthz`)).status).toBe(200);
      expect((await httpFetch(`${base}/`)).status).toBe(200);
    } finally {
      await server.stop({ timeoutMs: 1000 });
    }
  });

  it('is off in development unless configured', async () => {
    const server = makeServer({}, { port: 0, hostname: '127.0.0.1', dev: true });
    await server.start();
    try {
      for (let i = 0; i < 5; i++) {
        expect((await httpFetch(`http://127.0.0.1:${server.port}/api/transfer`)).status).toBe(200);
      }
      expect(server.apiRateLimiter).toBe(false);
    } finally {
      await server.stop({ timeoutMs: 1000 });
    }
  });
});
