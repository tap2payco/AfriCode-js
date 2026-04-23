import { html, Layout, patterns } from 'africode';
import '../components/index.js';

export default function PatternsPage() {
    return Layout({
        title: "Patterns - AfriCode Design Vocabulary",
        children: html`
            <af-navbar logo="AfriCode" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/patterns" class="active">Patterns</a>
                <a href="/components">Components</a>
                <a href="/performance">Performance</a>
            </af-navbar>

            <af-hero 
                title="Design Vocabulary" 
                subtitle="Procedural patterns inspired by the mathematics and aesthetics of the Global Majority."
                pattern="${patterns.generateTuareg({ size: 100 })}"
                style="padding-top: 80px;"
            ></af-hero>

            <af-section title="Cultural Motifs">
                <af-grid min-width="350px" gap="40px">
                    <af-card image="${patterns.generateTuareg({ size: 400 })}">
                        <h3>Tuareg Cross</h3>
                        <p>A Sahara-inspired geometry symbolizing direction and protection.</p>
                    </af-card>
                    
                    <af-card image="${patterns.generateGeez({ size: 400 })}">
                        <h3>Ge'ez Rhythm</h3>
                        <p>Calligraphic staccato from Ethiopia's ancient writing system.</p>
                    </af-card>

                    <af-card image="${patterns.generateBoli({ size: 400 })}">
                        <h3>Bambara Earth</h3>
                        <p>Earthy organic textures from Mali's ritual mud-craft.</p>
                    </af-card>

                    <af-card image="${patterns.generateKente({ size: 400 })}">
                        <h3>Kente Prestige</h3>
                        <p>The iconic woven language of West African royalty.</p>
                    </af-card>

                    <af-card image="${patterns.generateNdebele({ size: 400 })}">
                        <h3>Ndebele Symmetry</h3>
                        <p>Bold, colorful geometric murals from Southern Africa.</p>
                    </af-card>

                    <af-card image="${patterns.generateKuba({ size: 400 })}">
                        <h3>Kuba Grid</h3>
                        <p>Complex raffia-inspired interlocking shapes from Central Africa.</p>
                    </af-card>
                </af-grid>
            </af-section>

            <af-section variant="muted" title="Tech Patterns">
                <af-grid min-width="350px" gap="40px">
                    <af-card image="${patterns.generateCircuit({ size: 400, primaryColor: '#1eb53a' })}">
                        <h3>Digital Soul</h3>
                        <p>A fusion of modern circuitry and organic African rhythm.</p>
                    </af-card>
                </af-grid>
            </af-section>

            <footer style="padding: 80px 20px; text-align: center; opacity: 0.6;">
                <p>&copy; 2026 AfriCode Framework. Culture as Code.</p>
            </footer>
        `
    });
}
