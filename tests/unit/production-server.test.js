import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
// tests/setup.js stubs globalThis.fetch; the start/stop test needs real HTTP
import { fetch as httpFetch } from 'bun';
import * as fsp from 'node:fs/promises';
import * as path from 'node:path';

import { BunHTTPServer } from '../../core/bun-runtime.js';
import { createLogger } from '../../core/logging.js';

const TEST_DIR = path.resolve('./test-production-server');

function captureLogger(format = 'json') {
  const lines = [];
  const logger = createLogger({
    format,
    level: 'debug',
    write: (_level, line) => lines.push(line),
  });
  return { logger, lines };
}

function makeServer(options = {}) {
  return new BunHTTPServer({
    projectRoot: TEST_DIR,
    configPath: false,
    logger: captureLogger().logger,
    ...options,
  });
}

beforeAll(async () => {
  await fsp.mkdir(path.join(TEST_DIR, 'pages', 'api'), { recursive: true });
  await fsp.mkdir(path.join(TEST_DIR, 'styles'), { recursive: true });
  await fsp.writeFile(
    path.join(TEST_DIR, 'pages', 'api', 'echo.js'),
    'export function GET(request) { return { id: request.requestId, q: request.query.get("q"), method: request.method }; }\n' +
      'export async function POST(request) { return { body: await request.json() }; }'
  );
  await fsp.writeFile(
    path.join(TEST_DIR, 'pages', 'api', 'any.js'),
    'export default function handler(request) { return { method: request.method }; }'
  );
  await fsp.writeFile(
    path.join(TEST_DIR, 'pages', 'api', 'boom.js'),
    'export function GET() { throw new Error("database password is hunter2"); }'
  );
  await fsp.writeFile(
    path.join(TEST_DIR, 'pages', 'api', 'slow.js'),
    'export async function GET() { await Bun.sleep(300); return { done: true }; }'
  );
  await fsp.writeFile(path.join(TEST_DIR, 'styles', 'site.css'), 'body{}');
});

afterAll(async () => {
  await fsp.rm(TEST_DIR, { recursive: true, force: true });
});

describe('health endpoints', () => {
  it('reports live and ready', async () => {
    const server = makeServer();
    const live = await server.fetch(new Request('http://localhost/healthz'));
    const ready = await server.fetch(new Request('http://localhost/readyz'));
    expect(live.status).toBe(200);
    expect(await live.json()).toEqual({ status: 'ok' });
    expect(ready.status).toBe(200);
    expect(live.headers.get('Set-Cookie')).toBeNull();
  });

  it('reports not ready while shutting down', async () => {
    const server = makeServer();
    server.shuttingDown = true;
    const ready = await server.fetch(new Request('http://localhost/readyz'));
    expect(ready.status).toBe(503);
  });

  it('can be disabled in config', async () => {
    const server = makeServer({ config: { server: { healthCheck: false } } });
    const res = await server.fetch(new Request('http://localhost/healthz'));
    expect(res.status).toBe(404);
  });
});

describe('request ids', () => {
  it('generates one per request and exposes it to handlers', async () => {
    const server = makeServer();
    const res = await server.fetch(new Request('http://localhost/api/echo'));
    const id = res.headers.get('X-Request-Id');
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect((await res.json()).id).toBe(id);
  });

  it('keeps a well-formed incoming id and replaces a malformed one', async () => {
    const server = makeServer();
    const kept = await server.fetch(
      new Request('http://localhost/api/echo', { headers: { 'X-Request-Id': 'trace-abc.123' } })
    );
    expect(kept.headers.get('X-Request-Id')).toBe('trace-abc.123');

    const replaced = await server.fetch(
      new Request('http://localhost/api/echo', { headers: { 'X-Request-Id': 'bad id <script>' } })
    );
    expect(replaced.headers.get('X-Request-Id')).not.toContain('script');
  });
});

describe('one handler signature', () => {
  it('passes a request-shaped context with query and body helpers', async () => {
    const server = makeServer();
    const get = await server.fetch(new Request('http://localhost/api/echo?q=hello'));
    expect(await get.json()).toMatchObject({ q: 'hello', method: 'GET' });

    const post = await server.fetch(
      new Request('http://localhost/api/echo', {
        method: 'POST',
        body: JSON.stringify({ a: 1 }),
        headers: { 'Content-Type': 'application/json' },
      })
    );
    expect(await post.json()).toEqual({ body: { a: 1 } });
  });

  it('falls back to a default export for any method', async () => {
    const server = makeServer();
    const res = await server.fetch(new Request('http://localhost/api/any', { method: 'PATCH' }));
    expect(await res.json()).toEqual({ method: 'PATCH' });
  });

  it('answers HEAD with the GET handler and rejects unknown methods with 405', async () => {
    const server = makeServer();
    const head = await server.fetch(new Request('http://localhost/api/echo', { method: 'HEAD' }));
    expect(head.status).toBe(200);
    const del = await server.fetch(new Request('http://localhost/api/echo', { method: 'DELETE' }));
    expect(del.status).toBe(405);
    expect(del.headers.get('Allow')).toBe('GET, POST');
  });
});

describe('errors', () => {
  it('never returns error details in production', async () => {
    const server = makeServer();
    const res = await server.fetch(new Request('http://localhost/api/boom'));
    expect(res.status).toBe(500);
    const body = await res.text();
    expect(body).not.toContain('hunter2');
    expect(JSON.parse(body).requestId).toBe(res.headers.get('X-Request-Id'));
  });

  it('shows the stack in development', async () => {
    const server = makeServer({ dev: true });
    const res = await server.fetch(new Request('http://localhost/api/boom'));
    expect(await res.text()).toContain('hunter2');
  });
});

describe('structured logging', () => {
  it('writes one JSON access line per request', async () => {
    const { logger, lines } = captureLogger('json');
    const server = makeServer({ logger });
    const res = await server.fetch(new Request('http://localhost/api/echo'));

    const entry = lines.map((l) => JSON.parse(l)).find((e) => e.msg === 'request');
    expect(entry).toMatchObject({
      level: 'info',
      method: 'GET',
      path: '/api/echo',
      status: 200,
      requestId: res.headers.get('X-Request-Id'),
    });
    expect(typeof entry.durationMs).toBe('number');
    expect(typeof entry.time).toBe('string');
  });

  it('logs the stack of a failed route against its request id', async () => {
    const { logger, lines } = captureLogger('json');
    const server = makeServer({ logger });
    const res = await server.fetch(new Request('http://localhost/api/boom'));

    const entry = lines.map((l) => JSON.parse(l)).find((e) => e.msg === 'route error');
    expect(entry.requestId).toBe(res.headers.get('X-Request-Id'));
    expect(entry.err.message).toContain('hunter2');
  });

  it('respects the level threshold and child fields', () => {
    const lines = [];
    const logger = createLogger({
      format: 'json',
      level: 'warn',
      write: (_l, line) => lines.push(line),
    });
    logger.info('hidden');
    logger.child({ service: 'api' }).warn('shown');
    expect(lines.length).toBe(1);
    expect(JSON.parse(lines[0])).toMatchObject({ msg: 'shown', service: 'api', level: 'warn' });
  });
});

describe('static assets', () => {
  it('caches assets in production but not in development', async () => {
    const prod = await makeServer().fetch(new Request('http://localhost/styles/site.css'));
    expect(prod.headers.get('Cache-Control')).toContain('max-age');
    const dev = await makeServer({ dev: true }).fetch(
      new Request('http://localhost/styles/site.css')
    );
    expect(dev.headers.get('Cache-Control')).toBeNull();
  });
});

describe('built-in auth endpoints', () => {
  it('are off unless config.auth.endpoints is true', async () => {
    const server = makeServer();
    const res = await server.fetch(
      new Request('http://localhost/api/auth/register', { method: 'POST', body: '{}' })
    );
    expect(res.status).toBe(404);
  });
});

describe('start and graceful stop', () => {
  it('listens on an ephemeral port and drains in-flight requests on stop', async () => {
    const server = makeServer({ port: 0, hostname: '127.0.0.1' });
    await server.start();
    const base = `http://127.0.0.1:${server.port}`;

    expect((await httpFetch(`${base}/healthz`)).status).toBe(200);

    const slow = httpFetch(`${base}/api/slow`);
    await Bun.sleep(50);
    await server.stop({ timeoutMs: 5000 });

    const res = await slow;
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ done: true });
    expect(server.server).toBeNull();
  });
});
