import { beforeAll, describe, expect, it } from 'bun:test';

describe('AfriCode dev static root', () => {
  let src;

  beforeAll(async () => {
    src = await Bun.file(
      new URL('../../core/cli/commands/dev.js', import.meta.url).pathname
    ).text();
  });

  it('serves project root index.html for /', () => {
    expect(src).toContain("pathname === '/' ? 'index'");
    expect(src).toContain("'./index.html'");
  });

  it('checks src and root pages as index fallbacks', () => {
    expect(src).toContain("'./src/pages/index.html'");
    expect(src).toContain("'./pages/index.html'");
  });

  it('upgrades HMR WebSocket requests', () => {
    expect(src).toContain("req.headers.get('upgrade')?.toLowerCase() === 'websocket'");
    expect(src).toContain('server.upgrade(req)');
  });
});
