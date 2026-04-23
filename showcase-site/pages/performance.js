import { Layout, html, patterns } from 'africode';
import '../components/index.js';

export default function PerformancePage() {
    return Layout({
        title: "AfriCode Performance Audit",
        children: html`
            <af-navbar logo="AfriCode" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/patterns">Patterns</a>
                <a href="/about">About</a>
                <a href="/community">Community</a>
                <a href="/performance" class="active">Performance</a>
            </af-navbar>

            <af-hero 
                title="Performance Audit" 
                subtitle="Lightning fast by design. No bloat, just rhythm."
                style="padding-top: 80px;"
                pattern="${patterns.circuit({ primaryColor: '#00A86B' })}">
            </af-hero>

            <af-section title="Real-Time Performance" variant="brand">
                <af-grid min-width="250px" gap="24px">
                    <af-card>
                        <h3 style="color: var(--green-500); margin-bottom: 0.5rem; font-size: 1rem;">TTFB</h3>
                        <p id="ttfb" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">...</p>
                        <p style="font-size: 0.75rem; color: var(--slate-400);">First Byte</p>
                    </af-card>
                    <af-card>
                        <h3 style="color: var(--blue-500); margin-bottom: 0.5rem; font-size: 1rem;">FCP</h3>
                        <p id="fcp" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">...</p>
                        <p style="font-size: 0.75rem; color: var(--slate-400);">First Paint</p>
                    </af-card>
                    <af-card>
                        <h3 style="color: var(--gold-500); margin-bottom: 0.5rem; font-size: 1rem;">Load</h3>
                        <p id="total-load" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">...</p>
                        <p style="font-size: 0.75rem; color: var(--slate-400);">Total Window Load</p>
                    </af-card>
                </af-grid>
            </af-section>

            <af-section title="Latest Build Metrics" variant="muted">
                <af-grid min-width="250px" gap="24px">
                    <af-card>
                        <h3 style="color: var(--purple-500); margin-bottom: 0.5rem; font-size: 1rem;">Build Time</h3>
                        <p id="build-time" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">--</p>
                        <p style="font-size: 0.75rem; color: var(--slate-400);">Total CI/Build Duration</p>
                    </af-card>
                    <af-card>
                        <h3 style="color: var(--cyan-500); margin-bottom: 0.5rem; font-size: 1rem;">Bundle Time</h3>
                        <p id="bundle-time" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">--</p>
                        <p style="font-size: 0.75rem; color: var(--slate-400);">JS Bundling Speed</p>
                    </af-card>
                    <af-card>
                        <h3 style="color: var(--brand-green); margin-bottom: 0.5rem; font-size: 1rem;">Pages</h3>
                        <p id="page-count" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">--</p>
                        <p style="font-size: 0.75rem; color: var(--slate-400);">Static Pages Count</p>
                    </af-card>
                </af-grid>
            </af-section>

            <af-section title="Framework Benchmarks">
                <af-grid min-width="400px">
                    <af-card>
                        <h4 style="margin-bottom: 1rem;">Why AfriCode is Fast:</h4>
                        <ul style="list-style: none; padding: 0;">
                            <li style="margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.5rem;">
                                <span style="color: var(--green-500);">⚡</span>
                                <div>
                                    <strong>Zero-JS Hydration:</strong> Islands only load JS when needed.
                                </div>
                            </li>
                            <li style="margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.5rem;">
                                <span style="color: var(--green-500);">⚡</span>
                                <div>
                                    <strong>No Virtual DOM:</strong> Direct DOM manipulation via Vanilla Web Components.
                                </div>
                            </li>
                            <li style="margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.5rem;">
                                <span style="color: var(--green-500);">⚡</span>
                                <div>
                                    <strong>Procedural Assets:</strong> SVG patterns generated at runtime.
                                </div>
                            </li>
                        </ul>
                    </af-card>
                    <af-card>
                        <canvas id="perf-chart" style="max-height: 250px;"></canvas>
                    </af-card>
                </af-grid>
            </af-section>

            <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
            <script>
                window.addEventListener('load', async () => {
                    const [nav] = performance.getEntriesByType('navigation');
                    const paint = performance.getEntriesByType('paint');
                    
                    if (nav) {
                        document.getElementById('ttfb').innerText = (nav.responseStart - nav.requestStart).toFixed(0) + 'ms';
                        document.getElementById('total-load').innerText = (nav.duration).toFixed(0) + 'ms';
                    }

                    const fcpEntry = paint.find(entry => entry.name === 'first-contentful-paint');
                    if (fcpEntry) {
                        document.getElementById('fcp').innerText = fcpEntry.startTime.toFixed(0) + 'ms';
                    }

                    // Load build metrics
                    try {
                        const response = await fetch('/performance.json');
                        if (response.ok) {
                            const stats = await response.json();
                            document.getElementById('build-time').innerText = stats.totalBuildTime + 's';
                            document.getElementById('bundle-time').innerText = stats.bundleTime + 'ms';
                            document.getElementById('page-count').innerText = stats.pageCount;
                        }
                    } catch (e) {
                         console.warn('Could not load build stats. Run "africode build" to generate.');
                    }

                    // Performance Comparison Chart
                    const ctx = document.getElementById('perf-chart').getContext('2d');
                    new Chart(ctx, {
                        type: 'bar',
                        data: {
                            labels: ['AfriCode', 'React (Vite)', 'Next.js'],
                            datasets: [{
                                label: 'JS Payload Size (KB)',
                                data: [12, 145, 230],
                                backgroundColor: ['#00A86B', '#61dafb', '#000000'],
                                borderRadius: 8
                            }]
                        },
                        options: {
                            responsive: true,
                            plugins: {
                                legend: { display: false },
                                title: { display: true, text: 'Initial JS Payload (KB)', color: '#94a3b8' }
                            },
                            scales: {
                                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#94a3b8' } },
                                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                            }
                        }
                    });
                });
            </script>
        `
    });
}
