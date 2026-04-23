import { html, Layout } from 'africode';
import '../components/index.js';

export default function AboutPage() {
    return Layout({
        title: "About - AfriCode",
        children: html`
            <af-navbar logo="AfriCode" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/patterns">Patterns</a>
                <a href="/about" class="active">About</a>
                <a href="/community">Community</a>
                <a href="/performance">Performance</a>
            </af-navbar>

            <af-hero 
                title="The Vision." 
                subtitle="Reclaiming the digital landscape through authentic design and uncompromising performance."
            ></af-hero>

            <af-section id="mission" title="Our Mission">
                <div style="max-width: 800px; margin: 0 auto;">
                    <p style="font-size: 1.2rem; color: var(--text-muted); line-height: 1.8;">
                        For too long, the web has been built on tools that ignore the cultural richness of the global majority. 
                        AfriCode exists to change that. We combine the world's fastest runtime (Bun) with design patterns 
                        rooted in African geometry and aesthetics.
                    </p>
                    
                    <af-grid min-width="300px" gap="32px" style="margin-top: 64px;">
                        <af-card>
                            <h3 style="color: var(--afri-gold);">Nairobi Origins</h3>
                            <p>Inspired by the tech hubs of Kilimani and Westlands, where necessity drives innovation.</p>
                        </af-card>
                        <af-card>
                            <h3 style="color: var(--afri-red);">Global Standard</h3>
                            <p>Built to compete with any framework on speed, while offering a unique cultural baseline.</p>
                        </af-card>
                    </af-grid>
                </div>
            </af-section>

            <af-section variant="muted" title="Core Values">
                <af-grid min-width="280px" gap="24px">
                    <af-card>
                        <h3>Performance First</h3>
                        <p>If it's not fast, it's not accessible. We target 0KB JS baselines.</p>
                    </af-card>
                    <af-card>
                        <h3>Cultural Sovereignty</h3>
                        <p>Our math and patterns are as valid as any other CSS framework.</p>
                    </af-card>
                    <af-card>
                        <h3>Open Ecosystem</h3>
                        <p>100% MIT Licensed. Owned by the community.</p>
                    </af-card>
                </af-grid>
            </af-section>
        `
    });
}
