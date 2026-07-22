import { html } from '../core/html.js';

export default function Playground() {
  return html`
    <main class="playground-shell">
      <section class="hero">
        <p>Playground</p>
        <h1>Try AfriCode primitives in one place.</h1>
        <p>Live A2UI preview, component snippets, and plugin snapshots sit side by side.</p>
        <nav>
          <a href="/">Home</a>
          <a href="/docs">Docs</a>
          <a href="/showcase">Showcase</a>
        </nav>
      </section>

      <section class="grid">
        <article>
          <h2>A2UI Preview</h2>
          <div id="a2ui-preview" class="preview-pane"></div>
          <button id="render-preview" type="button">Render preview</button>
        </article>

        <article>
          <h2>Component Snippet</h2>
          <pre><code>&lt;af-card&gt;
  &lt;af-button variant="primary"&gt;Continue&lt;/af-button&gt;
&lt;/af-card&gt;</code></pre>
        </article>

        <article>
          <h2>Plugin Contract</h2>
          <pre><code>manifest: name + version + compatibleWith
hooks: approved lifecycle only
mode: safe or strict</code></pre>
        </article>
      </section>
    </main>

    <script type="module">
      const preview = document.getElementById('a2ui-preview');
      const button = document.getElementById('render-preview');

      button.addEventListener('click', () => {
        preview.innerHTML = [
          '<af-card>',
          '<h3>Design a safe UI</h3>',
          '<p>A2UI renders only whitelisted components.</p>',
          '<af-button variant="primary">Launch</af-button>',
          '</af-card>'
        ].join('');
      });

      button.click();
    </script>
  `;
}
