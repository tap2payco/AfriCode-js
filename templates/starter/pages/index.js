import { html, Layout, store } from 'africode';

/**
 * The new default Home Page
 * Written entirely in JavaScript.
 */
export default function HomePage() {
    return Layout({
        title: "AfriCode Starter",
        children: html`
            <af-navbar logo="Starter" theme="dark"></af-navbar>
            
            <main style="max-width: 1000px; margin: 0 auto; padding: 40px;">
                <af-hero 
                    title="JS-First" 
                    subtitle="This page is rendered from index.js"
                    pattern="maasai">
                </af-hero>

                <div style="margin-top: 40px; display: grid; gap: 20px;">
                    <af-card title="No HTML files?">
                        <p>Correct. AfriCode now treats JavaScript as the first-class citizen for everything.</p>
                        <p>Edit <code style="color: yellow">pages/index.js</code> to see changes.</p>
                    </af-card>
                </div>
            </main>
        `
    });
}
