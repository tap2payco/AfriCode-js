import { html } from '../core/html.js';

export default function Home({ state }) {
  const count = state.counter?.value || 0;

  return html`
    <main>
      <section>
        <p>AfriCode Framework</p>
        <h1>Bun-native full stack for safe UI, plugins, and fintech flows.</h1>
        <p>Counter: ${count}</p>
        <nav>
          <a href="/increment">Increase</a>
          <a href="/docs">Docs</a>
          <a href="/playground">Playground</a>
          <a href="/showcase">Showcase</a>
        </nav>
      </section>
    </main>
  `;
}
