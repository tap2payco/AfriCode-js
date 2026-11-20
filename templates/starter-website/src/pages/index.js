import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Website Starter' };
}

export default function HomePage({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Website Starter',
    children: html`
      <main class="site-shell">
        <af-navbar logo="AfriCode Site" theme="tanzania">
          <a href="#features">Features</a>
          <a href="#proof">Proof</a>
          <a href="#contact">Contact</a>
          <af-theme-toggle></af-theme-toggle>
        </af-navbar>

        <af-hero
          title="Launch a fast, structured site with AfriCode"
          subtitle="A production-minded starter for product pages, service sites and content launches: clean sections, theme tokens, and a contact-ready call to action."
          pattern="kente"
        >
          <af-button slot="actions" variant="primary" size="lg">Start a project</af-button>
          <af-button slot="actions" variant="ghost" size="lg">Explore sections</af-button>
        </af-hero>

        <af-section id="features" title="Everything a small site needs first">
          <af-feature-grid columns="3">
            <af-card variant="elevated" theme="tanzania">
              <h3>Clear sections</h3>
              <p>
                Hero, feature grid, proof row and call to action are composed from registered
                components, so there is no layout scaffolding to rewrite.
              </p>
            </af-card>
            <af-card variant="elevated" theme="maasai">
              <h3>Theme tokens</h3>
              <p>
                CSS variables make brand changes predictable across light and dark modes, and every
                component reads the same tokens.
              </p>
            </af-card>
            <af-card variant="elevated" theme="ndebele">
              <h3>Cultural patterns</h3>
              <p>
                Kente, Kanga and Shuka backdrops are generated as SVG at render time, so there are
                no image assets to ship or optimise.
              </p>
            </af-card>
          </af-feature-grid>
        </af-section>

        <af-section id="proof" title="Measurable foundations">
          <af-feature-grid columns="3">
            <af-ui-stat label="AfriCode components on this page" value="14" trend="up"></af-ui-stat>
            <af-ui-stat label="Image assets shipped" value="0" trend="neutral"></af-ui-stat>
            <af-ui-stat label="Shared theme system" value="1" trend="neutral"></af-ui-stat>
          </af-feature-grid>
        </af-section>

        <af-section id="contact" title="Wire this up to your own endpoint">
          <af-cta-banner
            title="Ready to make it yours?"
            subtitle="Point the form below at your mailing provider and ship."
            cta-text="Start a project"
          ></af-cta-banner>

          <form class="signup">
            <af-input
              type="email"
              name="email"
              label="Email address"
              placeholder="you@example.com"
              theme="tanzania"
            ></af-input>
            <af-button variant="primary" size="md">Notify me</af-button>
          </form>

          <p class="muted">
            The <code>.env.example</code> file includes contact and newsletter placeholders.
          </p>
        </af-section>

        <af-footer company="AfriCode" year="2026">
          <p slot="description">
            Built with AfriCode, a Bun-native framework with an African design system.
          </p>
        </af-footer>
      </main>

      <script type="module">
        document.querySelector('.signup').addEventListener('submit', (event) => {
          event.preventDefault();
          const button = event.currentTarget.querySelector('af-button');
          if (button) {
            button.textContent = 'Received';
          }
        });
      </script>
    `,
  });
}
