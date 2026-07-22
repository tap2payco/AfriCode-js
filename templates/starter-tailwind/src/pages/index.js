import '../tailwind-loader.js';
import { html, Layout } from '@africode/core';

/**
 * Home Page — Tailwind Starter
 * Route: /
 *
 * Tailwind utility classes work inside AfriCode components because
 * the compiled CSS is injected into the Shadow DOM via tailwind-loader.js.
 */
export default function HomePage() {
    return Layout({
        title: "AfriCode + Tailwind",
        children: html`
            <af-navbar logo="Tailwind App" theme="dark"></af-navbar>

            <main style="max-width: 1000px; margin: 0 auto; padding: 40px;">
                <af-hero
                    title="AfriCode + Tailwind CSS"
                    subtitle="Utility-first styling inside Web Components."
                    pattern="kente">
                </af-hero>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; margin-top: 40px;">
                    <af-card>
                        <h3>Shadow DOM Friendly</h3>
                        <p>Tailwind utilities are injected into every component's Shadow Root via ConstructableStyleSheet.</p>
                    </af-card>

                    <af-card>
                        <h3>Zero Config</h3>
                        <p>Run <code>npm run dev</code> and Tailwind compiles alongside AfriCode's dev server.</p>
                    </af-card>
                </div>

                <section style="margin-top: 40px;">
                  <h2>AfriCode UI Kit Demo</h2>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px; margin-top: 24px;">
                    <af-card bordered clickable>
                      <h3>UI Button</h3>
                      <af-ui-button variant="primary" size="lg">Primary Action</af-ui-button>
                      <af-ui-button variant="secondary" size="md">Secondary</af-ui-button>
                    </af-card>

                    <af-card bordered>
                      <h3>UI Input</h3>
                      <af-ui-input label="Email" placeholder="you@example.com"></af-ui-input>
                    </af-card>

                    <af-card bordered>
                      <h3>UI Kit Extras</h3>
                      <div style="display: grid; gap: 16px;">
                        <af-ui-badge variant="success">Live</af-ui-badge>
                        <af-ui-switch size="md" checked></af-ui-switch>
                      </div>
                    </af-card>

                    <af-card bordered>
                      <h3>UI Card</h3>
                      <p>This card is part of the AfriCode-native UI Kit.</p>
                    </af-card>
                  </div>
                </section>
            </main>
        `
    });
}
