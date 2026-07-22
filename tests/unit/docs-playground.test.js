import { describe, it, expect } from 'bun:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

describe('Docs and Playground Routes', () => {
  it('should expose routed docs, playground, and showcase pages', async () => {
    const docsPath = join(process.cwd(), 'pages', 'docs.js');
    const playgroundPath = join(process.cwd(), 'pages', 'playground.js');
    const showcasePath = join(process.cwd(), 'pages', 'showcase.js');

    expect(existsSync(docsPath)).toBe(true);
    expect(existsSync(playgroundPath)).toBe(true);
    expect(existsSync(showcasePath)).toBe(true);

    const docs = await import('../../pages/docs.js');
    const playground = await import('../../pages/playground.js');
    const showcase = await import('../../pages/showcase.js');

    expect(typeof docs.default).toBe('function');
    expect(typeof playground.default).toBe('function');
    expect(typeof showcase.default).toBe('function');
  });
});
