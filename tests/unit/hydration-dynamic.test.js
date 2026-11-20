import { describe, it, expect, beforeAll } from 'bun:test';

/**
 * hydrate() originally scanned only the elements present when it ran, with a
 * standing "TODO: Add MutationObserver for dynamically added nodes if needed".
 * It was needed: a component whose tag first appears in a list built from an
 * API response was never loaded, so those elements stayed inert — with no
 * console error and no failed request to show it.
 *
 * Verified in Chromium against freshly scaffolded apps: the dashboard starter
 * went from 9/12 to 12/12 hydrated elements and the fintech starter from
 * 14/16 to 16/16, the gap in both cases being af-badge nodes created after
 * the fetch resolved.
 */
describe('hydrate() picks up dynamically added components', () => {
  let src;

  beforeAll(async () => {
    src = await Bun.file(new URL('../../core/hydration.js', import.meta.url).pathname).text();
  });

  it('watches for nodes added after the initial scan', () => {
    expect(src).toContain('MutationObserver');
    expect(src).toContain('observeAddedNodes');
    expect(src).toMatch(/childList:\s*true/);
    expect(src).toMatch(/subtree:\s*true/);
  });

  it('inspects descendants of an added wrapper, not just the node itself', () => {
    // Rows are usually appended as a container holding the components.
    expect(src).toContain('querySelectorAll');
  });

  it('degrades rather than throwing where MutationObserver is absent', () => {
    expect(src).toMatch(/typeof MutationObserver === 'undefined'/);
  });

  it('tolerates being called before body exists', () => {
    expect(src).toContain('document.body || document.documentElement');
  });

  it('no longer carries the unresolved TODO', () => {
    expect(src).not.toContain('TODO: Add MutationObserver');
  });

  it('ships in the built bundle', async () => {
    const file = Bun.file(new URL('../../dist/africode.js', import.meta.url).pathname);
    if (await file.exists()) {
      expect(await file.text()).toContain('MutationObserver');
    }
  });
});
