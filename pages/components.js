import { html, Layout } from 'africode';

/**
 * Refined Components Showcase
 * Premium design with hover effects and visual hierarchy.
 */
export default function ComponentsPage() {
    return Layout({
        title: "Components - AfriCode",
        meta: html`<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">`,
        children: html`
            <style>
                body { font-family: 'Inter', system-ui, sans-serif; background: #0a0a0f; color: #e2e8f0; margin: 0; }
                
                /* Hero */
                .page-hero {
                    text-align: center; padding: 100px 20px 60px;
                    background: radial-gradient(ellipse at top, rgba(30,181,58,0.1), transparent 60%);
                }
                .page-hero h1 { 
                    font-size: 3.5rem; font-weight: 800; letter-spacing: -0.03em;
                    background: linear-gradient(to right, #fff, #64748b);
                    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                    margin-bottom: 12px;
                }
                .page-hero p { color: #64748b; font-size: 1.1rem; }

                /* Component Grid */
                .grid {
                    max-width: 1200px; margin: 0 auto; padding: 40px 20px;
                    display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 24px;
                }
                
                /* Card Styling */
                .demo-card {
                    background: linear-gradient(145deg, rgba(30,41,59,0.6), rgba(15,23,42,0.8));
                    border: 1px solid rgba(255,255,255,0.05); border-radius: 16px;
                    padding: 28px; backdrop-filter: blur(10px);
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                }
                .demo-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 20px 40px rgba(0,0,0,0.4);
                }
                .demo-card h3 { 
                    font-size: 1rem; font-weight: 600; margin-bottom: 20px; color: #fff;
                    display: flex; align-items: center; gap: 8px;
                }
                .demo-card h3::before { 
                    content: ''; width: 4px; height: 16px; background: #fcd116; border-radius: 2px;
                }

                /* Component Previews */
                .preview { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
                .preview-note { font-size: 0.8rem; color: #64748b; margin-top: 12px; }
            </style>

            <af-navbar logo="Components" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/components" class="active">Components</a>
            </af-navbar>

            <section class="page-hero">
                <h1>UI Components</h1>
                <p>Production-ready, accessible, and culturally rich.</p>
            </section>

            <div class="grid">
                <!-- Buttons -->
                <div class="demo-card">
                    <h3>Buttons</h3>
                    <div class="preview">
                        <af-button variant="primary">Primary</af-button>
                        <af-button variant="secondary">Secondary</af-button>
                        <af-button variant="outline">Outline</af-button>
                    </div>
                    <p class="preview-note">Supports variants: primary, secondary, outline, ghost.</p>
                </div>

                <!-- Cards -->
                <div class="demo-card">
                    <h3>Cards</h3>
                    <af-card title="Standard Card">
                        <p>The fundamental container for any content block.</p>
                    </af-card>
                </div>

                <!-- Cultural Card -->
                <div class="demo-card">
                    <h3>Kanga Card</h3>
                    <af-kanga-card proverb="Haraka haraka haina baraka.">
                        <p>Haste has no blessing.</p>
                    </af-kanga-card>
                </div>

                <!-- Inputs -->
                <div class="demo-card">
                    <h3>Inputs</h3>
                    <div class="preview" style="flex-direction: column;">
                        <af-input placeholder="Username"></af-input>
                        <af-input type="password" placeholder="Password"></af-input>
                    </div>
                </div>

                <!-- Alerts -->
                <div class="demo-card">
                    <h3>Alerts</h3>
                    <div class="preview" style="flex-direction: column;">
                        <af-alert variant="success">Operation completed</af-alert>
                        <af-alert variant="warning">Proceed with caution</af-alert>
                    </div>
                </div>

                <!-- Icons -->
                <div class="demo-card">
                    <h3>Icons</h3>
                    <div class="preview" style="color: #fcd116; font-size: 1.5rem;">
                        <af-icon name="check" size="28"></af-icon>
                        <af-icon name="x" size="28"></af-icon>
                        <af-icon name="search" size="28"></af-icon>
                        <af-icon name="menu" size="28"></af-icon>
                        <af-icon name="arrow-right" size="28"></af-icon>
                    </div>
                    <p class="preview-note">Built-in SVG icon library. Zero dependencies.</p>
                </div>

                <!-- Forms -->
                <div class="demo-card">
                    <h3>Smart Forms</h3>
                    <af-form action="/api/subscribe" style="display: flex; gap: 10px;">
                        <af-input placeholder="Enter your email"></af-input>
                        <af-button type="submit" variant="primary">
                            Go <af-icon name="arrow-right" size="14"></af-icon>
                        </af-button>
                    </af-form>
                    <p class="preview-note">Auto-handles loading, JSON submission, and events.</p>
                </div>

                <!-- Loaders -->
                <div class="demo-card">
                    <h3>Loaders</h3>
                    <div class="preview" style="gap: 24px;">
                        <af-loader></af-loader>
                        <af-skeleton style="width: 150px; height: 20px;"></af-skeleton>
                    </div>
                </div>
            </div>
        `
    });
}
