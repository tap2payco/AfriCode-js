import { html, Layout, store } from 'africode';

export default function IndexPage() {
    return Layout({
        title: "AfriCode JS App",
        children: html`
            <af-navbar logo="AfriCode JS" theme="dark"></af-navbar>
            
            <main style="max-width: 800px; margin: 0 auto; padding: 40px;">
                <af-hero 
                    title="Pure JavaScript" 
                    subtitle="No HTML files. Just Logic."
                    pattern="kente">
                </af-hero>

                <div style="margin-top: 40px;">
                    <af-card title="Why JS?">
                        <p>
                            By moving to JS-first, we gain:
                            <ul>
                                <li>Single File Components</li>
                                <li>Type Safety (JSDoc/TS)</li>
                                <li>Dynamic Composition</li>
                            </ul>
                        </p>
                        <af-button variant="primary" onclick="alert('JS works!')">
                            Test Interaction
                        </af-button>
                    </af-card>
                </div>
            </main>
        `
    });
}
