import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import * as fsp from 'node:fs/promises';
import * as path from 'node:path';

import { BunHTTPServer } from '../../core/bun-runtime.js';

const ROOT_SITE = './test-dev-root-site';
const SRC_SITE = './test-dev-src-site';

describe('AfriCode dev static root', () => {
  let src;

  beforeAll(async () => {
    src = await Bun.file(
      new URL('../../core/cli/commands/dev.js', import.meta.url).pathname
    ).text();

    await fsp.mkdir(ROOT_SITE, { recursive: true });
    await fsp.writeFile(path.join(ROOT_SITE, 'index.html'), '<h1>Root index</h1>');

    await fsp.mkdir(path.join(SRC_SITE, 'src', 'pages'), { recursive: true });
    await fsp.mkdir(path.join(SRC_SITE, 'src', 'styles'), { recursive: true });
    await fsp.writeFile(path.join(SRC_SITE, 'src', 'pages', 'index.html'), '<h1>HTML page</h1>');
    await fsp.writeFile(
      path.join(SRC_SITE, 'src', 'pages', 'index.js'),
      "export function loader() { return { title: 'JS page' }; }\n" +
        'export default function Page({ data }) { return `<h1>${data.title}</h1>`; }'
    );
    await fsp.writeFile(path.join(SRC_SITE, 'src', 'styles', 'main.css'), 'body{}');
  });

  afterAll(async () => {
    await fsp.rm(ROOT_SITE, { recursive: true, force: true });
    await fsp.rm(SRC_SITE, { recursive: true, force: true });
  });

  it('serves project root index.html for /', async () => {
    const server = new BunHTTPServer({ projectRoot: ROOT_SITE, configPath: false, dev: true });
    const res = await server.handleRequest(new Request('http://localhost/'));
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('Root index');
  });

  it('prefers src/pages/index.js over index.html and passes loader data', async () => {
    const server = new BunHTTPServer({ projectRoot: SRC_SITE, configPath: false, dev: true });
    const res = await server.handleRequest(new Request('http://localhost/'));
    expect(await res.text()).toContain('<h1>JS page</h1>');
  });

  it('serves scaffolded assets from src/ by their public path', async () => {
    const server = new BunHTTPServer({ projectRoot: SRC_SITE, configPath: false, dev: true });
    const res = await server.handleRequest(new Request('http://localhost/styles/main.css'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/css');
  });

  it('upgrades HMR WebSocket requests', () => {
    expect(src).toContain("req.headers.get('upgrade')?.toLowerCase() === 'websocket'");
    expect(src).toContain('server.upgrade(req)');
  });

  it('routes everything else through the shared BunHTTPServer pipeline', () => {
    expect(src).toContain('new BunHTTPServer(');
    expect(src).toContain('dev: true');
  });
});
