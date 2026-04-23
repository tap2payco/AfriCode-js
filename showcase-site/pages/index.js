import { html, Layout, patterns } from 'africode';
import '../components/index.js';

export default function LandingPage() {
    // Generate patterns for background
    const pattern = patterns.circuit({ size: 100, primaryColor: '#334155', secondaryColor: '#1e293b' });

    return Layout({
        title: "AfriCode - The Rhythmic Web Framework",
        children: html`
            <af-navbar logo="AfriCode" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/patterns">Patterns</a>
                <a href="/about">About</a>
                <a href="/community">Community</a>
                <a href="/performance">Performance</a>
                <a href="/contact">Contact</a>
                <af-language-switcher current="en"></af-language-switcher>
            </af-navbar>

            <!-- Hero Section -->
            <div style="background-image: url('${pattern}'); background-size: cover; background-attachment: fixed; position: relative; padding-top: 80px;">
                <div style="position: absolute; inset: 0; background: radial-gradient(circle at center, transparent, var(--brand-dark));"></div>
                
                <af-hero 
                    title="The Rhythm of the Web." 
                    subtitle="A high-performance framework inspired by African design patterns. Built for speed, sovereignty, and soul."
                    style="position: relative; z-index: 10;"
                >
                    <div slot="actions">
                        <af-button variant="primary" size="lg" onclick="window.location.href='/docs'">
                            Get Started
                        </af-button>
                        <af-button variant="outline" size="lg" onclick="window.location.href='/components'">
                            Explore Components
                        </af-button>
                    </div>
                </af-hero>
            </div>

            <!-- Features Grid -->
            <af-section>
                <h2 style="text-align: center; font-size: 2.5rem; margin-bottom: 50px;">Why AfriCode?</h2>
                <af-grid min-width="280px" gap="30px">
                    <af-card title="Islands Architecture">
                        <p style="color: var(--text-muted);">Zero-KB JS target by default. Interactive pieces hydrate only when needed.</p>
                    </af-card>
                    <af-card title="Native Motion">
                        <p style="color: var(--text-muted);">Declarative animations powered by Motion One. High performance, low footprint.</p>
                    </af-card>
                    <af-card title="Culture-as-Code">
                        <p style="color: var(--text-muted);">Built-in SVG patterns and cultural design tokens for authentic expression.</p>
                    </af-card>
                    <af-card title="Bun-Powered">
                        <p style="color: var(--text-muted);">The fastest runtime on earth. Built-in bundler, test runner, and SSG engine.</p>
                    </af-card>
                </af-grid>
            </af-section>

            <!-- Global Patterns Showcase -->
            <af-section variant="brand">
                <div style="text-align: center; margin-bottom: 60px;">
                    <h2 style="font-size: 3rem; margin-bottom: 16px; font-family: 'Outfit';">Cultural Design Intelligence</h2>
                    <p style="max-width: 800px; margin: 0 auto; color: var(--text-muted); font-size: 1.2rem; line-height: 1.6;">
                        AfriCode isn't just a framework; it's a bridge to digital sovereignty. Our procedural engine generates authentic patterns that adapt to your brand.
                    </p>
                </div>
                
                <af-grid min-width="320px" gap="32px">
                    <af-card clickable image="${patterns.generateTuareg({ size: 400 })}">
                        <h3>Tuareg Indigo</h3>
                        <p>Exploring the geometric constellations and silver craftsmanship of the Sahara's "Blue Men".</p>
                        <div slot="footer">
                            <af-button variant="outline" size="sm">Explore Sahara Pattern</af-button>
                        </div>
                    </af-card>
                    
                    <af-card clickable image="${patterns.generateGeez({ size: 400 })}">
                        <h3>Ge'ez Calligraphy</h3>
                        <p>The abstract rhythm of one of humanity's ancient writing systems, re-imagined for the modern web.</p>
                        <div slot="footer">
                            <af-button variant="outline" size="sm">View Script Variations</af-button>
                        </div>
                    </af-card>
                    
                    <af-card clickable image="${patterns.generateBoli({ size: 400 })}">
                        <h3>Bambara Boli</h3>
                        <p>Organic, mud-cloth inspired ritual geometries from the heart of Mali's design heritage.</p>
                        <div slot="footer">
                            <af-button variant="outline" size="sm">See Clay Textures</af-button>
                        </div>
                    </af-card>
                </af-grid>
            </af-section>

            <!-- Interactive Demo Area -->
            <af-section variant="muted">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center;">
                    <div>
                        <h2 style="font-size: 2.5rem; margin-bottom: 20px;">Design at the Speed of Light.</h2>
                        <p style="font-size: 1.15rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 30px;">
                            Our layout system allows you to stack components like bricks. Spend zero time on boilerplate and 100% on your vision.
                        </p>
                        <af-button variant="secondary" onclick="window.location.href='/components'">
                            Launch Component Library
                        </af-button>
                    </div>
                    <div style="background: var(--slate-950); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 40px; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">
                        <af-tabs>
                            <div slot="tab" data-target="t1">Speed</div>
                            <div slot="tab" data-target="t2">Design</div>
                            <div id="t1" slot="panel" style="padding: 20px 0;">
                                <af-progress value="98" label="Lighthouse Performance Score"></af-progress>
                                <p style="margin-top: 20px; font-size: 0.9rem; color: var(--brand-green);">✔ Optimized for Core Web Vitals</p>
                            </div>
                            <div id="t2" slot="panel" style="padding: 20px 0;">
                                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                                    <af-badge variant="success">Inter</af-badge>
                                    <af-badge variant="warning">Slate</af-badge>
                                    <af-badge variant="danger">Maasai</af-badge>
                                    <af-badge variant="primary">Kente</af-badge>
                                </div>
                            </div>
                        </af-tabs>
                    </div>
                </div>
            </af-section>

            <footer style="padding: 80px 20px; text-align: center; border-top: 1px solid var(--border-color);">
                <p style="color: var(--text-muted);">&copy; 2026 AfriCode Framework. Built for the future of the African Web.</p>
            </footer>
        `
    });
}
