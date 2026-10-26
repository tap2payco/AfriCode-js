/**
 * A2UI extractor tests
 *
 * The A2UI manifest exists so an AI agent can discover which components exist
 * and how to call them. Two failure modes matter:
 *
 *   1. Under-reporting — the manifest knows a component exists but nothing
 *      about its attributes, so the agent guesses. The shipped manifest was in
 *      this state for months: every attribute was a bare {"type":"string"}.
 *   2. Over-reporting — the manifest claims something the code does not
 *      support, so the agent emits markup that silently does nothing.
 *
 * These tests pin both directions.
 */

import { describe, it, expect } from 'bun:test';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import {
  extractComponentMetadata,
  topLevelKeys,
  NON_COMPONENT_FILES,
} from '../../core/a2ui-extract.js';

const read = (file) => readFileSync(join('components', file), 'utf8');
const extract = (file) => extractComponentMetadata(file, read(file));

describe('topLevelKeys', () => {
  it('ignores keys of nested objects', () => {
    const src = "const t = { info: { bg: '#fff', text: '#000' }, error: { bg: '#f00' } };";
    expect(topLevelKeys(src, src.indexOf('{'))).toEqual(['info', 'error']);
  });

  it('captures a trailing key with no comma', () => {
    const src = 'const t = { a: 1, b: 2 };';
    expect(topLevelKeys(src, src.indexOf('{'))).toEqual(['a', 'b']);
  });

  it('is not fooled by braces inside strings', () => {
    const src = "const t = { a: '}{', b: 2 };";
    expect(topLevelKeys(src, src.indexOf('{'))).toEqual(['a', 'b']);
  });

  it('returns null on an unbalanced literal', () => {
    const src = 'const t = { a: 1';
    expect(topLevelKeys(src, src.indexOf('{'))).toBeNull();
  });
});

describe('A2UI metadata extraction', () => {
  it('reads the tag from the real registration, not the filename', () => {
    expect(extract('button.js').tagName).toBe('af-button');
    expect(extract('ui-card.js').tagName).toBe('af-ui-card');
  });

  it('returns null for files that register no custom element', () => {
    expect(extractComponentMetadata('base.js', read('base.js'))).toBeNull();
  });

  it('recovers enum values without nested-object pollution', () => {
    const alert = extract('alert.js');
    // 'bg' / 'border' / 'icon' are keys of the per-type style objects and
    // must never appear as allowed values of the `type` attribute.
    expect(alert.attributes.type.enum).toEqual(['success', 'warning', 'error', 'info']);
  });

  it('recovers enum values declared only as CSS classes', () => {
    const button = extract('button.js');
    expect(button.attributes.variant.enum).toContain('primary');
    expect(button.attributes.variant.enum).toContain('ghost');
    expect(button.attributes.size.enum).toEqual(['lg', 'md', 'sm']);
  });

  it("records the component's own fallback as the default", () => {
    expect(extract('button.js').attributes.theme.default).toBe('tanzania');
    expect(extract('alert.js').attributes.type.default).toBe('info');
  });

  it('types presence-only attributes as boolean', () => {
    expect(extract('button.js').attributes.disabled).toMatchObject({
      type: 'boolean',
      default: false,
    });
    // styled via :host([bordered]) rather than read in JS
    expect(extract('ui-card.js').attributes.bordered.type).toBe('boolean');
  });

  it('never asserts required: true, which static analysis cannot prove', () => {
    for (const file of readdirSync('components').filter((f) => f.endsWith('.js'))) {
      const meta = extractComponentMetadata(file, read(file));
      if (!meta) {
        continue;
      }
      for (const [name, cfg] of Object.entries(meta.attributes)) {
        expect(cfg.required, `${meta.tagName}[${name}]`).not.toBe(true);
      }
    }
  });

  it('reports named and default slots', () => {
    const shell = extract('dashboard-shell.js');
    expect(shell.slots).toContain('sidebar');
    expect(shell.slots).toContain('topbar');
    expect(extract('button.js').slots).toContain('default');
  });

  it('only reports events the component actually dispatches', () => {
    expect(extract('theme-toggle.js').events.map((e) => e.name)).toEqual(['theme-changed']);
    // A button that dispatches nothing must not advertise a click event
    expect(extract('button.js').events).toEqual([]);
  });

  it('builds an example using the real defaults', () => {
    const example = extract('button.js').example;
    expect(example).toStartWith('<af-button ');
    expect(example).toContain('theme="tanzania"');
    expect(example).not.toContain('undefined');
  });

  it('only claims escaping for components that render via the html helper', () => {
    const usesHelper = /\bhtml`/.test(read('ui-card.js'));
    const notes = extract('ui-card.js').securityNotes;
    expect(notes).toBe(
      usesHelper
        ? 'Renders via the html tagged template, which escapes interpolated values.'
        : 'Writes to shadowRoot.innerHTML directly; validate any value passed in as an attribute.'
    );
  });
});

describe('COMPONENT_SCHEMA.json (committed manifest)', () => {
  const schema = JSON.parse(readFileSync('COMPONENT_SCHEMA.json', 'utf8'));
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

  it('declares the current package version', () => {
    expect(schema.version).toBe(pkg.version);
  });

  it('uses POSIX paths so it resolves off Windows', () => {
    for (const c of schema.components) {
      expect(c.filePath, c.tagName).not.toContain('\\');
    }
  });

  it('covers every component that registers an element', () => {
    const expected = readdirSync('components')
      .filter((f) => f.endsWith('.js') && !NON_COMPONENT_FILES.includes(f))
      .map((f) => extractComponentMetadata(f, read(f)))
      .filter(Boolean)
      .map((m) => m.tagName)
      .sort();
    expect(schema.components.map((c) => c.tagName).sort()).toEqual(expected);
  });

  it('is in sync with the extractor (regenerate if this fails)', () => {
    for (const c of schema.components) {
      const file = c.filePath.replace('components/', '');
      expect(extract(file), c.tagName).toMatchObject({
        tagName: c.tagName,
        attributes: c.attributes,
        slots: c.slots,
      });
    }
  });

  it('is reproducible, so drift is detectable', () => {
    // The manifest used to carry a generation timestamp, which meant every run
    // produced a diff and "is this up to date?" was unanswerable. Keep it
    // stable so a stale manifest is a real, visible difference.
    expect(schema).not.toHaveProperty('timestamp');
  });

  it('carries real attribute metadata, not bare string stubs', () => {
    const attrs = schema.components.flatMap((c) => Object.values(c.attributes));
    expect(attrs.length).toBeGreaterThan(200);
    expect(attrs.filter((a) => a.enum).length).toBeGreaterThan(20);
    expect(attrs.filter((a) => a.default !== undefined).length).toBeGreaterThan(150);
    expect(attrs.filter((a) => a.type === 'boolean').length).toBeGreaterThan(30);
  });
});

describe('Component registry parity', () => {
  // COMPONENT_SCHEMA.json is what AI agents read to decide which tags exist.
  // components/index.js is what actually registers custom elements. When they
  // disagree, the catalog advertises a component that renders as an inert
  // unknown element in the browser — which is exactly the hallucination the
  // manifest is supposed to prevent, except the manifest is the one lying.
  //
  // This drifted to 20 of 83 components (af-cta-banner, af-faq-accordion,
  // af-carousel, af-product-card and others) before a demo page caught it.
  const schema = JSON.parse(readFileSync('COMPONENT_SCHEMA.json', 'utf8'));
  const registry = readFileSync('components/index.js', 'utf8');

  const isRegistered = (tagName, filePath) => {
    const moduleName = filePath.split('/').pop();
    const lazy = registry.includes(`'${tagName}'`);
    const eager = new RegExp(
      `export \\{[^}]+\\} from '\\./${moduleName.replace('.', '\\.')}'`
    ).test(registry);
    return lazy || eager;
  };

  it('registers every catalogued component', () => {
    const unregistered = schema.components
      .filter((c) => !isRegistered(c.tagName, c.filePath))
      .map((c) => c.tagName);
    expect(unregistered).toEqual([]);
  });

  it('registers no component that is not catalogued', () => {
    const catalogued = new Set(schema.components.map((c) => c.tagName));
    const mapped = [...registry.matchAll(/'(af-[a-z0-9-]+)':\s*\(\)\s*=>/g)].map((m) => m[1]);
    const phantom = mapped.filter((t) => !catalogued.has(t));
    expect(phantom).toEqual([]);
  });
});
