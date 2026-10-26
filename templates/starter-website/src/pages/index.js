import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Website Starter' };
}

export default function HomePage({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Website Starter',
    children: html`
      <main class="site-shell">
        <nav class="nav" aria-label="Primary">
          <a class="brand" href="/">AfriCode Site</a>
          <div class="nav-links">
            <a href="#features">Features</a>
            <a href="#proof">Proof</a>
            <a href="#contact">Contact</a>
            <button class="button" id="theme-toggle" type="button">Toggle theme</button>
          </div>
        </nav>

        <section class="hero">
          <div>
            <span class="eyebrow">Website starter</span>
            <h1>Launch a fast, structured site with AfriCode.</h1>
            <p class="hero-copy">
              A production-minded starter for product pages, service sites, and content launches
              with clean sections, theme tokens, and a contact-ready call to action.
            </p>
            <div class="hero-actions">
              <a class="button primary" href="#contact">Start a project</a>
              <a class="button" href="#features">Explore sections</a>
            </div>
          </div>

          <aside class="hero-panel" aria-label="Site readiness">
            <div class="signal">
              <span class="muted">Pages</span>
              <strong>4 sections</strong>
            </div>
            <div class="signal">
              <span class="muted">Theme</span>
              <strong>Light and dark</strong>
            </div>
            <div class="signal">
              <span class="muted">Forms</span>
              <strong>Contact-ready</strong>
            </div>
          </aside>
        </section>

        <section class="section" id="features">
          <div class="section-head">
            <div>
              <span class="eyebrow">Structure</span>
              <h2>Everything a small site needs first</h2>
            </div>
            <p class="muted">Swap copy, connect forms, and keep moving.</p>
          </div>
          <div class="grid">
            <article class="card">
              <h3>Clear sections</h3>
              <p>Hero, feature grid, proof area, and CTA are ready without extra layout work.</p>
            </article>
            <article class="card">
              <h3>Theme tokens</h3>
              <p>CSS variables make brand changes predictable across light and dark modes.</p>
            </article>
            <article class="card">
              <h3>Component-ready</h3>
              <p>Import AfriCode components when the project grows beyond static sections.</p>
            </article>
          </div>
        </section>

        <section class="section" id="proof">
          <div class="grid">
            <article class="proof">
              <h3>98</h3>
              <p>Performance-minded structure with minimal client JavaScript.</p>
            </article>
            <article class="proof">
              <h3>0</h3>
              <p>Framework lock-in for the content layer.</p>
            </article>
            <article class="proof">
              <h3>1</h3>
              <p>Shared theme system for every starter page.</p>
            </article>
          </div>
        </section>

        <section class="cta" id="contact">
          <div>
            <span class="eyebrow">Contact</span>
            <h2>Connect this CTA to your own endpoint.</h2>
            <p class="muted">
              The <code>.env.example</code> file includes contact and newsletter placeholders.
            </p>
          </div>
          <form class="signup">
            <input type="email" placeholder="you@example.com" aria-label="Email address" />
            <button class="button primary" type="submit">Notify me</button>
          </form>
        </section>
      </main>

      <script type="module">
        document.querySelector('#theme-toggle').addEventListener('click', () => {
          const root = document.documentElement;
          root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        });

        document.querySelector('.signup').addEventListener('submit', (event) => {
          event.preventDefault();
          event.currentTarget.querySelector('button').textContent = 'Received';
        });
      </script>
    `,
  });
}
