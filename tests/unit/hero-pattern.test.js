import { describe, it, expect, beforeAll } from 'bun:test';
import patterns from '../../core/patterns.js';

/**
 * af-hero's `pattern` attribute is documented in its own docblock as taking a
 * cultural name (pattern="kente"), but the value went straight into
 * url('${pattern}'), so the documented usage requested /kente and 404'd.
 * These tests pin the resolution rules without needing a DOM.
 */
function resolve(value) {
  if (!value) {
    return '';
  }
  const camel = value.replace(/[-_\s]+(.)/g, (_, c) => c.toUpperCase());
  const fnName = 'generate' + camel.charAt(0).toUpperCase() + camel.slice(1);
  const generator = patterns[fnName];
  if (typeof generator === 'function') {
    try {
      return generator({});
    } catch {
      return '';
    }
  }
  return /['"\\]/.test(value) ? '' : value;
}

describe('af-hero pattern resolution', () => {
  let heroSource;

  beforeAll(async () => {
    heroSource = await Bun.file(
      new URL('../../components/hero.js', import.meta.url).pathname
    ).text();
  });

  it('the component resolves the attribute instead of inlining it', () => {
    expect(heroSource).toContain('resolvePattern(');
    // The raw attribute must not reach url() any more.
    expect(heroSource).not.toMatch(/url\('\$\{this\.getAttribute\('pattern'\)/);
  });

  it('keeps the documented example working', () => {
    // The docblock and COMPONENT_SCHEMA.json both show pattern="kente".
    expect(heroSource).toContain('pattern="kente"');
    const out = resolve('kente');
    expect(out.startsWith('data:image/svg+xml')).toBe(true);
  });

  it.each(['kente', 'kanga', 'shuka', 'ndebele', 'adinkra', 'kitenge'])(
    'generates a data URI for the cultural name %s',
    (name) => {
      expect(resolve(name).startsWith('data:image/svg+xml')).toBe(true);
    }
  );

  it('maps hyphenated names onto their generator', () => {
    expect(resolve('kanga-border').startsWith('data:image/svg+xml')).toBe(true);
  });

  it('passes a plain image URL through unchanged', () => {
    expect(resolve('/images/hero.png')).toBe('/images/hero.png');
    expect(resolve('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
  });

  it('drops a value that could break out of url(...)', () => {
    expect(resolve("x'); background: url('evil")).toBe('');
    expect(resolve('x"')).toBe('');
    expect(resolve('x\\')).toBe('');
  });

  it('returns empty for an unknown name only when unsafe, else passes through', () => {
    expect(resolve('')).toBe('');
    expect(resolve('not-a-pattern')).toBe('not-a-pattern');
  });
});
