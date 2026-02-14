import { html, Layout, componentMap } from 'africode';
import { generateMetadata } from 'africode/core/seo.js';

/**
 * Documentation Hub
 * Route: /docs
 */
export default function DocsPage() {
    const meta = generateMetadata({
        title: 'AfriCode Documentation - The Rhythmic Web Framework',
        description: 'Learn how to build performant, African-inspired web applications with AfriCode.',
        url: 'https://africode.dev/docs'
    });

    return Layout({
        title: "AfriCode Documentation",
        meta: meta,
        children: html`
            <af-navbar logo="AfriCode Docs" theme="dark"></af-navbar>
            
            <div style="display: flex; min-height: 100vh; padding-top: 80px;">
                <!-- Sidebar -->
                <aside style="width: 250px; position: fixed; height: calc(100vh - 80px); overflow-y: auto; border-right: 1px solid rgba(255,255,255,0.1); padding: 20px;">
                    <nav style="display: flex; flex-direction: column; gap: 10px;" role="navigation" aria-label="Documentation Navigation">
                        <div style="font-weight: bold; color: var(--kente-gold); margin-bottom: 10px; margin-top: 20px;">GETTING STARTED</div>
                        <a href="#intro" class="doc-link">Introduction</a>
                        <a href="#seo" class="doc-link">SEO & Performance</a>
                        <a href="#install" class="doc-link">Installation</a>
                        <a href="#structure" class="doc-link">Project Structure</a>
                        
                        <div style="font-weight: bold; color: var(--kente-gold); margin-bottom: 10px; margin-top: 20px;">CORE CONCEPTS</div>
                        <a href="#islands" class="doc-link">Islands Architecture</a>
                        <a href="#africanity" class="doc-link">Africanity Design</a>
                        <a href="#3d" class="doc-link">3D Integration</a>

                        <div style="font-weight: bold; color: var(--kente-gold); margin-bottom: 10px; margin-top: 20px;">COMPONENTS</div>
                        <a href="#buttons" class="doc-link">Buttons</a>
                        <a href="#cards" class="doc-link">Cards</a>
                    </nav>
                </aside>

                <!-- Main Content -->
                <main style="margin-left: 250px; padding: 40px; max-width: 800px;" role="main">
                    <section id="intro">
                        <h1>Introduction</h1>
                        <p class="lead">AfriCode is a full-stack framework designed to amplify African digital expression through performance and pattern.</p>
                        <af-alert variant="info">
                            <strong>New in v2.4.0:</strong> Islands Architecture and 3D Starter Templates!
                        </af-alert>
                    </section>

                    <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.1); margin: 40px 0;">

                    <section id="seo">
                        <h2>SEO & Performance ⚡</h2>
                        <p>AfriCode is built for the Semantic Web. We automatically pre-render your pages (SSG) for instant indexing by search engines.</p>
                        <af-card title="Semantic Best Practices">
                            <ul style="list-style: disc; padding-left: 20px; margin-top: 10px; color: var(--text-secondary);">
                                <li>Use <code>&lt;main&gt;</code> for primary content.</li>
                                <li>Use <code>&lt;header&gt;</code> and <code>&lt;footer&gt;</code> for layout regions.</li>
                                <li>Provide <code>alt</code> text for all cultural assets.</li>
                            </ul>
                        </af-card>
                    </section>

                    <section id="install">
                        <h2>Installation</h2>
                        <p>Create a new project instantly using Bun:</p>
                        <pre style="background: #1e1e24; padding: 20px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); color: #a9b1d6;"><code>bunx create-africode my-app</code></pre>
                        
                        <h3>3D Starter</h3>
                        <p>To start with Three.js pre-configured:</p>
                        <pre style="background: #1e1e24; padding: 20px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); color: #a9b1d6;"><code>bunx create-africode my-app --template 3d</code></pre>
                    </section>

                    <section id="africanity" style="margin-top: 60px;">
                        <h2>The "Culture-as-Code" Strategy</h2>
                        <p>We don't just use hex codes; we use history. Utilize our new design tokens:</p>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 20px; margin-top: 20px;">
                            <div class="color-swatch" style="--bg: var(--maasai-red)">Maasai Red</div>
                            <div class="color-swatch" style="--bg: var(--maasai-blue)">Maasai Blue</div>
                            <div class="color-swatch" style="--bg: var(--kente-gold); color: black;">Kente Gold</div>
                            <div class="color-swatch" style="--bg: var(--kente-green)">Kente Green</div>
                            <div class="color-swatch" style="--bg: var(--tuareg-indigo)">Tuareg Indigo</div>
                        </div>
                    </section>
                </main>
            </div>

            <style>
                .doc-link { color: var(--text-muted); text-decoration: none; padding: 5px 0; transition: color 0.2s; }
                .doc-link:hover { color: var(--text-primary); }
                h1 { font-size: 3rem; background: linear-gradient(to right, #fff, #94a3b8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                h2 { margin-top: 40px; color: var(--text-primary); }
                .lead { font-size: 1.25rem; color: var(--text-secondary); line-height: 1.6; }
                .color-swatch { 
                    background: var(--bg); height: 100px; border-radius: 12px; 
                    display: flex; align-items: flex-end; padding: 10px; font-weight: bold; font-size: 0.8rem;
                }
            </style>
        `
    });
}
