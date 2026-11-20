import { describe, it, expect, beforeAll } from 'bun:test';

/**
 * af-input renders its real <input> inside the shadow root, which FormData
 * cannot traverse. Before this was fixed, a form containing
 * <af-input name="email"> submitted with no email field at all and nothing
 * reported the loss — the starter templates avoided the component for exactly
 * this reason. Verified in Chromium: FormData now yields both a value typed
 * into the shadow input and one set through the value property.
 *
 * These assertions are source-level because bun's test runner has no DOM, so
 * the component class cannot be instantiated here.
 */
describe('af-input form association', () => {
  let src;

  beforeAll(async () => {
    src = await Bun.file(new URL('../../components/input.js', import.meta.url).pathname).text();
  });

  it('declares itself form-associated', () => {
    expect(src).toMatch(/static\s+formAssociated\s*=\s*true/);
  });

  it('attaches ElementInternals defensively', () => {
    // attachInternals throws if called twice and is missing on old engines.
    expect(src).toContain('attachInternals');
    expect(src).toMatch(/typeof this\.attachInternals === 'function'/);
  });

  it('publishes the value to the owning form', () => {
    expect(src).toContain('setFormValue');
  });

  it('re-publishes on every path that changes the value', () => {
    const sync = '_syncFormValue()';
    // the value setter, user input, connection, and re-render all count
    expect(src.split(sync).length - 1).toBeGreaterThanOrEqual(5);
    // render() replaces the inner input, so the attribute path must re-sync
    const attrBlock = src.slice(
      src.indexOf('attributeChangedCallback'),
      src.indexOf('_attachInputListeners()', src.indexOf('attributeChangedCallback')) + 200
    );
    expect(attrBlock).toContain(sync);
  });

  it('resets with its form', () => {
    expect(src).toContain('formResetCallback');
  });

  it('exposes form and name accessors', () => {
    expect(src).toMatch(/get form\(\)/);
    expect(src).toMatch(/get name\(\)/);
  });

  it('ships form association in the built bundles', async () => {
    // A fix present in source but missing from dist/ would not reach anyone.
    for (const bundle of ['../../dist/africode.js', '../../dist/components.js']) {
      const file = Bun.file(new URL(bundle, import.meta.url).pathname);
      if (!(await file.exists())) {
        continue;
      }
      expect(await file.text()).toContain('formAssociated');
    }
  });
});
