import { html, Layout } from 'africode';
import '../components/index.js';

export default function AboutPage() {
  return Layout({
    title: 'About AfriCode - Creotix Technologies',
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
        title="Built by Creotix Technologies."
        subtitle="AfriCode is a Bun-native framework with file-based routing, Web Components, and practical project starters."
      ></af-hero>

      <af-section id="mission" title="Our Mission">
        <div style="max-width: 800px; margin: 0 auto;">
          <p style="font-size: 1.2rem; color: var(--text-muted); line-height: 1.8;">
            Creotix Technologies develops AfriCode to give product teams an inspectable foundation
            for building web applications with Bun and standard web technologies. Cultural patterns
            and design references are part of the framework's visual toolkit, not a substitute for
            application-specific product work.
          </p>

          <af-grid min-width="300px" gap="32px" style="margin-top: 64px;">
            <af-card>
              <h3 style="color: var(--afri-gold);">Creotix Technologies</h3>
              <p>AfriCode is developed and maintained by the Creotix Technologies team.</p>
            </af-card>
            <af-card>
              <h3 style="color: var(--afri-red);">Cloud Direction</h3>
              <p>
                AMD AI Cloud and Alibaba Cloud are target environments to evaluate, not bundled
                integrations or certified deployments.
              </p>
            </af-card>
          </af-grid>
        </div>
      </af-section>

      <af-section variant="muted" title="Core Values">
        <af-grid min-width="280px" gap="24px">
          <af-card>
            <h3>Practical Foundations</h3>
            <p>
              Prefer inspectable code and standard JavaScript, HTML, and CSS over unsupported
              performance promises.
            </p>
          </af-card>
          <af-card>
            <h3>Cultural Design</h3>
            <p>
              Offer African-inspired patterns and visual references as reusable tools for
              application teams.
            </p>
          </af-card>
          <af-card>
            <h3>Open Source</h3>
            <p>
              AfriCode is distributed under the MIT License and maintained by Creotix Technologies.
            </p>
          </af-card>
        </af-grid>
      </af-section>
    `,
  });
}
