import { html, Layout } from 'africode';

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
            </main>
        `
    });
}
