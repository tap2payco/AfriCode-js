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
                        <af-button variant="ghost">Ghost</af-button>
                    </div>
                </div>

                <!-- Navigation -->
                <div class="demo-card">
                    <h3>Navigation & Structure</h3>
                    <div class="preview" style="flex-direction: column; gap: 15px;">
                        <af-accordion>
                            <div slot="header">Accordion Item</div>
                            <div slot="content">Content hidden by default.</div>
                        </af-accordion>
                        <af-tabs>
                            <div slot="tab" data-target="t1">Tab 1</div>
                            <div slot="tab" data-target="t2">Tab 2</div>
                            <div id="t1" slot="panel">Panel 1 Content</div>
                            <div id="t2" slot="panel">Panel 2 Content</div>
                        </af-tabs>
                    </div>
                </div>

                <!-- Data Display -->
                <div class="demo-card">
                    <h3>Data Display</h3>
                    <div class="preview" style="flex-direction: column;">
                        <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                            <af-badge variant="success">Active</af-badge>
                            <af-badge variant="warning">Pending</af-badge>
                            <af-badge variant="danger">Error</af-badge>
                        </div>
                        <div style="display: flex; gap: 10px; align-items: center;">
                            <af-avatar src="https://i.pravatar.cc/150?img=3" alt="User"></af-avatar>
                            <af-avatar initials="AF" alt="AfriCode"></af-avatar>
                        </div>
                        <af-divider></af-divider>
                        <af-progress value="75" label="Loading..."></af-progress>
                    </div>
                </div>

                <!-- Overlays -->
                <div class="demo-card">
                    <h3>Overlays</h3>
                    <div class="preview">
                        <af-button onclick="document.querySelector('af-modal').open = true">Open Modal</af-button>
                        <af-button onclick="const t = document.createElement('af-toast'); t.message='Hello World'; document.body.appendChild(t);">Trigger Toast</af-button>
                        <span style="display: inline-block; padding: 10px;">
                            <af-tooltip content="I am a tooltip!">Hover Me</af-tooltip>
                        </span>
                    </div>
                    <af-modal title="Example Modal">
                        <p>This is a modal window. You can put any content here.</p>
                        <div slot="footer">
                            <af-button variant="primary" onclick="this.closest('af-modal').open = false">Close</af-button>
                        </div>
                    </af-modal>
                </div>

                <!-- Form Elements -->
                <div class="demo-card">
                    <h3>Form Elements</h3>
                    <div class="preview" style="flex-direction: column; gap: 15px;">
                        <af-input placeholder="Text Input"></af-input>
                        <af-select>
                            <option value="" disabled selected>Select an option</option>
                            <option value="1">Option 1</option>
                            <option value="2">Option 2</option>
                        </af-select>
                        <af-dropdown trigger="Dropdown Menu">
                            <a href="#">Action 1</a>
                            <a href="#">Action 2</a>
                            <button>Action 3</button>
                        </af-dropdown>
                    </div>
                </div>

                <!-- Icons -->
                <div class="demo-card">
                    <h3>Icons</h3>
                    <div class="preview" style="color: #fcd116; font-size: 1.5rem; flex-wrap: wrap;">
                        <af-icon name="check" size="24"></af-icon>
                        <af-icon name="x" size="24"></af-icon>
                        <af-icon name="search" size="24"></af-icon>
                        <af-icon name="menu" size="24"></af-icon>
                        <af-icon name="user" size="24"></af-icon>
                        <af-icon name="settings" size="24"></af-icon>
                        <af-icon name="arrow-right" size="24"></af-icon>
                        <af-icon name="chevron-down" size="24"></af-icon>
                    </div>
                </div>

                <!-- Cards -->
                <div class="demo-card">
                    <h3>Cards</h3>
                    <af-card title="Standard Card" style="margin-bottom: 20px;">
                        <p>Basic container.</p>
                    </af-card>
                    <af-kanga-card proverb="Haraka haraka haina baraka.">
                        <p>Haste has no blessing.</p>
                    </af-kanga-card>
                </div>
                
                <!-- 3D & Media -->
                <div class="demo-card" style="grid-column: span 1; md:grid-column: span 2;">
                    <h3>3D & Media</h3>
                    <div style="height: 200px; background: rgba(0,0,0,0.2); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                        <p style="color: #64748b;">(3D Viewer requires Three.js dependency)</p>
                        <!-- <af-model-viewer></af-model-viewer> -->
                    </div>
                    <div style="margin-top: 15px;">
                        <af-loader></af-loader>
                        <af-skeleton style="width: 100%; height: 20px; margin-top: 10px;"></af-skeleton>
                    </div>
                </div>
            </div>
        `
    });
}
