import { html, Layout } from 'africode';
import { format } from 'date-fns';
import '../components/index.js';

export default function IntegrationsPage() {
    const today = format(new Date(), 'EEEE, MMMM do, yyyy');

    return Layout({
        title: "Library Integrations - AfriCode",
        children: html`
            <af-navbar logo="Integrations" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/about">About</a>
                <a href="/community">Community</a>
                <a href="/performance">Performance</a>
                <a href="/contact">Contact</a>
            </af-navbar>

            <main style="padding-top: 80px;">
                <canvas id="confetti-canvas" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 999;"></canvas>

                <af-hero 
                    title="Works with Everything." 
                    subtitle="AfriCode plays nice with the entire npm ecosystem. Speed and flexibility, combined."
                ></af-hero>

                <af-section>
                    <af-grid min-width="350px" gap="30px">
                        <!-- Date FNS Demo -->
                        <af-card title="date-fns">
                            <p style="color: var(--text-muted); margin-bottom: 20px;">
                                Modern JavaScript date utility library. Imported and used natively.
                            </p>
                            <div style="background: var(--slate-950); padding: 16px; border-radius: var(--radius-md); border: 1px solid var(--border-color); font-family: monospace; color: var(--brand-gold);">
                                Today: ${today}
                            </div>
                        </af-card>

                        <!-- Confetti Demo -->
                        <af-card title="confetti-js">
                            <p style="color: var(--text-muted); margin-bottom: 20px;">
                                A high-performance confetti animation library. Simple to integrate.
                            </p>
                            <af-button variant="primary" id="party-btn" style="width: 100%;">
                                Trigger Celebration 🎉
                            </af-button>
                        </af-card>

                        <!-- Chart JS Demo -->
                        <af-card title="chart.js">
                            <p style="color: var(--text-muted); margin-bottom: 20px;">
                                Visualizing the Framework Adoption (Mock Data).
                            </p>
                            <div style="height: 200px;">
                                <canvas id="showcase-chart"></canvas>
                            </div>
                        </af-card>
                    </af-grid>
                </af-section>

                <af-section variant="muted">
                    <div style="text-align: center; max-width: 600px; margin: 0 auto;">
                        <h2 style="font-size: 2rem; margin-bottom: 20px;">Need more?</h2>
                        <p style="color: var(--text-muted); margin-bottom: 30px;">
                            Whether it's 3D with Three.js, Charts with Chart.js, or Auth with Supabase, AfriCode handles it all with zero boilerplate.
                        </p>
                        <af-button variant="outline" onclick="window.location.href='/docs#integrations'">
                            Read Integration Guide
                        </af-button>
                    </div>
                </af-section>
            </main>

            <script type="module">
                import ConfettiGenerator from 'confetti-js';
                import Chart from 'chart.js/auto';
                
                // 1. Confetti
                const confettiSettings = { 
                    target: 'confetti-canvas', 
                    max: 80, 
                    size: 2, 
                    animate: true, 
                    props: ['circle', 'square', 'triangle', 'line'], 
                    colors: [[165,104,246],[230,61,135],[0,199,228],[253,214,126]] 
                };
                const confetti = new ConfettiGenerator(confettiSettings);
                
                document.getElementById('party-btn').addEventListener('click', () => {
                    confetti.render();
                    setTimeout(() => confetti.clear(), 5000);
                });

                // 2. Chart.js
                const ctx = document.getElementById('showcase-chart');
                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr'],
                        datasets: [{
                            label: 'Downloads',
                            data: [1200, 1900, 3000, 5000],
                            backgroundColor: 'rgba(251, 191, 36, 0.5)',
                            borderColor: '#fbbf24',
                            borderWidth: 1
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                            x: { grid: { display: false } }
                        },
                        plugins: { legend: { display: false } }
                    }
                });
            </script>
        `
    });
}
