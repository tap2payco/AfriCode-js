import { describe, it, expect } from 'bun:test';
import { normalizeRenderOutput } from '../../core/cli/commands/build.js';

describe('Build Output Normalization', () => {
  it('should normalize a Response object to text', async () => {
    const response = new Response('Hello World', { status: 200, headers: { 'Content-Type': 'text/html' } });
    const output = await normalizeRenderOutput(response);
    expect(output).toBe('Hello World');
  });

  it('should normalize RawHtml to string', async () => {
    const { RawHtml } = await import('../../core/html.js');
    const raw = new RawHtml('<div>Ok</div>');
    const output = await normalizeRenderOutput(raw);
    expect(output).toBe('<div>Ok</div>');
  });

  it('should normalize undefined to empty string', async () => {
    const output = await normalizeRenderOutput(undefined);
    expect(output).toBe('');
  });

  it('should serialize objects to JSON', async () => {
    const output = await normalizeRenderOutput({ hello: 'world' });
    expect(output).toBe(JSON.stringify({ hello: 'world' }));
  });
});
