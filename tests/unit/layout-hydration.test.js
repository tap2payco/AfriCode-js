import { describe, it, expect } from 'bun:test';
import { Layout, html } from '../../core/html.js';

describe('Layout() client bootstrap', () => {
  it('calls init() rather than only loading the bundle', () => {
    // Loading dist/africode.js only *exports* init(). Without the call,
    // hydrate() never installs its IntersectionObserver and only the
    // components that self-register on import get a shadow root — the rest
    // stay inert unknown elements on every server-rendered page.
    const out = Layout({ children: html`<af-button>x</af-button>` }).toString();
    expect(out).toContain('import { init }');
    expect(out).toContain('init();');
    expect(out).toContain('/dist/africode.js');
  });

  it('points at the bundled build, not the raw SDK', () => {
    // core/sdk.js reaches bare specifiers (zod via validation.js) that no
    // browser resolves.
    const out = Layout({ children: '' }).toString();
    expect(out).toContain('/dist/africode.js');
    expect(out).not.toContain('core/sdk.js');
  });

  it('emits a plain src tag when hydration is opted out', () => {
    const out = Layout({ hydrate: false, children: '' }).toString();
    expect(out).toContain('src="/node_modules/@africode/core/dist/africode.js"');
    expect(out).not.toContain('init();');
  });

  it('omits the script entirely when script is empty', () => {
    const out = Layout({ script: '', children: '' }).toString();
    expect(out).not.toContain('<script');
  });

  it('refuses a script URL that would break out of the module body', () => {
    // The URL is inlined into raw script text, where HTML escaping does not
    // apply, so a quote would terminate the string and inject statements.
    expect(() => Layout({ script: '/a"); evil(); //', children: '' })).toThrow(/cannot be inlined/);
    expect(() => Layout({ script: '/a</script><script>evil()', children: '' })).toThrow();
  });

  it('does not escape the URL into entities inside the script body', () => {
    const out = Layout({ children: '' }).toString();
    expect(out).not.toContain('&quot;');
  });
});
