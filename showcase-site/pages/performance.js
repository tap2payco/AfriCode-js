import { Layout, html, patterns } from 'africode';
import '../components/index.js';

export default function PerformancePage() {
  return Layout({
    title: 'Browser Performance Measurements - AfriCode',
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
        title="Measure This Page"
        subtitle="The browser timings below describe this page load on your device. They are not framework benchmarks or a performance guarantee."
        style="padding-top: 80px;"
        pattern="${patterns.circuit({ primaryColor: '#00A86B' })}"
      >
      </af-hero>

      <af-section title="Current Page-Load Timings" variant="brand">
        <af-grid min-width="250px" gap="24px">
          <af-card>
            <h3 style="color: var(--green-500); margin-bottom: 0.5rem; font-size: 1rem;">TTFB</h3>
            <p id="ttfb" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">...</p>
            <p style="font-size: 0.75rem; color: var(--slate-400);">Time to first byte</p>
          </af-card>
          <af-card>
            <h3 style="color: var(--blue-500); margin-bottom: 0.5rem; font-size: 1rem;">FCP</h3>
            <p id="fcp" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">...</p>
            <p style="font-size: 0.75rem; color: var(--slate-400);">First Contentful Paint</p>
          </af-card>
          <af-card>
            <h3 style="color: var(--gold-500); margin-bottom: 0.5rem; font-size: 1rem;">Load</h3>
            <p id="total-load" style="font-size: 2rem; font-weight: 800; font-family: 'Outfit';">
              ...
            </p>
            <p style="font-size: 0.75rem; color: var(--slate-400);">Total Window Load</p>
          </af-card>
        </af-grid>
      </af-section>

      <af-section title="Application-Specific Results" variant="muted">
        <p>
          Build time, bundle size, and page-load performance depend on the application, selected
          dependencies, device, and hosting environment. Measure production builds under documented,
          repeatable conditions before making comparisons.
        </p>
      </af-section>

      <af-section title="Performance Considerations">
        <af-grid min-width="300px">
          <af-card>
            <h4 style="margin-bottom: 1rem;">Measure the application you deploy:</h4>
            <ul style="padding-inline-start: 20px;">
              <li style="margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.5rem;">
                <div>
                  <strong>Record conditions:</strong> Include the build, device, network, and
                  hosting details.
                </div>
              </li>
              <li style="margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.5rem;">
                <div>
                  <strong>Compare like for like:</strong> Use the same route, dependencies, and test
                  procedure.
                </div>
              </li>
              <li style="margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.5rem;">
                <div>
                  <strong>Report evidence:</strong> Do not present example values as measured
                  framework results.
                </div>
              </li>
            </ul>
          </af-card>
          <af-card>
            <h4>Framework capabilities</h4>
            <p>
              AfriCode uses Bun tooling and Web Components. The impact on a production application's
              performance must be measured for that application's workload.
            </p>
          </af-card>
        </af-grid>
      </af-section>

      <script>
        window.addEventListener('load', () => {
          const [nav] = performance.getEntriesByType('navigation');
          const paint = performance.getEntriesByType('paint');

          if (nav) {
            document.getElementById('ttfb').textContent =
              (nav.responseStart - nav.startTime).toFixed(0) + 'ms';
            document.getElementById('total-load').textContent = nav.duration.toFixed(0) + 'ms';
          }

          const fcpEntry = paint.find((entry) => entry.name === 'first-contentful-paint');
          if (fcpEntry) {
            document.getElementById('fcp').textContent = fcpEntry.startTime.toFixed(0) + 'ms';
          }
        });
      </script>
    `,
  });
}
