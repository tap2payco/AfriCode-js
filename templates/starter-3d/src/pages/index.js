import { html, Layout } from '@africode/core';

/**
 * Home Page
 * Route: /
 */
export default function HomePage() {
    return Layout({
        title: "Welcome to AfriCode",
        children: html`
            <script type="module" src="/components/af-model-viewer.js"></script>
            <af-navbar logo="AfriCode 3D" theme="dark"></af-navbar>
            
            <main style="max-width: 1200px; margin: 0 auto; padding: 40px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;">
                    <div>
                        <h1 style="font-size: 3.5rem; background: linear-gradient(to right, var(--kente-gold), var(--maasai-red)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
                            Future Heritage.
                        </h1>
                        <p style="font-size: 1.2rem; opacity: 0.8; line-height: 1.6;">
                            Experience the fusion of African artistry and WebGL performance.
                            This starter comes pre-configured with <b>Three.js</b>.
                        </p>
                        <div style="margin-top: 30px; display: flex; gap: 15px;">
                            <af-button variant="primary">Read Docs</af-button>
                            <af-button variant="outline">Explore 3D Assets</af-button>
                        </div>
                    </div>
                    
                    <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 20px;">
                        <af-model-viewer auto-rotate></af-model-viewer>
                        <div style="text-align: center; margin-top: 15px; font-size: 0.9rem; opacity: 0.6;">
                            Interact with the model directly in the browser.
                        </div>
                    </div>
                </div>

                <div style="margin-top: 80px;">
                    <af-accordion>
                        <div slot="header">🏛️ How is this configured?</div>
                        <div slot="content">
                            Check <code>components/af-model-viewer.js</code>. We use a standard Custom Element that wraps a Three.js scene.
                            State updates are handled via attributes.
                        </div>
                    </af-accordion>
                </div>
            </main>
        `
    });
}
