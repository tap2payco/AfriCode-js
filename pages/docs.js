import { html } from '../core/html.js';
import { registry } from '../core/plugins/index.js';
import { A2UISchemaManager } from '../core/a2ui-schema-manager.js';
import { componentMap } from '../components/index.js';

const pluginSnapshot = registry.getSnapshot();
const lifecycleGuide = registry.getLifecycleGuide();
const componentCount = pluginSnapshot.allowedHooks.length;
const schemaManager = new A2UISchemaManager();
schemaManager.schema.components = Object.keys(componentMap)
  .filter((tag) => tag.startsWith('af-'))
  .slice(0, 8)
  .map((tagName) => ({ tagName }));
const a2uiPreview = schemaManager.validateHTML(`
  <af-button variant="primary">Continue</af-button>
  <af-card>Ready-to-ship components</af-card>
`);

export default function Docs() {
  return html`
    <main class="docs-shell">
      <section class="hero">
        <p>Documentation</p>
        <h1>AfriCode is built around a small set of sharp primitives.</h1>
        <p>File-based routing, Web Components, plugin safety, and A2UI sit at the center.</p>
        <nav>
          <a href="/">Home</a>
          <a href="/playground">Playground</a>
          <a href="/showcase">Showcase</a>
        </nav>
      </section>

      <section class="grid">
        <article>
          <h2>Core Primitives</h2>
          <ul>
            <li><code>html</code> for safe template rendering</li>
            <li><code>components/</code> for Web Components</li>
            <li><code>pages/</code> for file-based routing</li>
            <li><code>core/plugins</code> for guarded extensibility</li>
            <li><code>core/a2ui</code> for AI-to-UI rendering</li>
          </ul>
        </article>

        <article>
          <h2>Plugin Lifecycle</h2>
          <ol>
            ${lifecycleGuide.map((step) => html`<li><strong>${step.step}</strong> ${step.description}</li>`)}
          </ol>
        </article>

        <article>
          <h2>Registry Snapshot</h2>
          <p>Framework version: ${pluginSnapshot.frameworkVersion}</p>
          <p>Mode: ${pluginSnapshot.mode}</p>
          <p>Allowed hooks: ${componentCount}</p>
          <p>Registered plugins: ${pluginSnapshot.plugins.length}</p>
        </article>

        <article>
          <h2>A2UI Contract</h2>
          <p>Safe preview: ${a2uiPreview.valid ? 'valid' : 'invalid'}</p>
          <p>Components are whitelisted, render paths are explicit, and raw HTML is rejected.</p>
        </article>
      </section>
    </main>
  `;
}
