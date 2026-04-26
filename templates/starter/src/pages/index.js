import { html, Layout } from 'africode';

/**
 * Home Page
 * Route: /
 */
export default function HomePage() {
    return Layout({
        title: "Welcome to AfriCode",
        children: html`
            <af-navbar logo="My App" theme="dark"></af-navbar>
            
            <main style="max-width: 1000px; margin: 0 auto; padding: 40px;">
                <af-hero 
                    title="Next-Gen African Web" 
                    subtitle="Built with the AfriCode JS Framework."
                    pattern="kente">
                </af-hero>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; margin-top: 40px;">
                    <af-card title="JS-First Architecture">
                        <p>No more HTML files. Logic and View utilize <code>pages/index.js</code>.</p>
                    </af-card>

                    <af-card title="Component System">
                        <p>Import components and use them directly in your template literals.</p>
                    </af-card>
                </div>
            </main>
        `
    });
}
