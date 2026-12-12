import { html, Layout } from 'africode';
import '../components/index.js';

export default function CommunityPage() {
  return Layout({
    title: 'Community - AfriCode',
    children: html`
      <af-navbar logo="Community" theme="dark">
        <a href="/">Home</a>
        <a href="/docs">Docs</a>
        <a href="/patterns">Patterns</a>
        <a href="/about">About</a>
        <a href="/community" class="active">Community</a>
        <a href="/performance">Performance</a>
      </af-navbar>

      <main style="padding-top: 80px;">
        <!-- Hero Section -->
        <af-hero
          title="Join the Tribe."
          subtitle="Connect with developers exploring AfriCode, contribute to the project, and share feedback with the Creotix Technologies team."
        >
          <div slot="actions">
            <af-button
              variant="primary"
              onclick="window.open('https://github.com/tap2payco/AfriCode-js/discussions', '_blank')"
            >
              Join GitHub Discussions
            </af-button>
            <af-button
              variant="outline"
              onclick="window.open('https://github.com/tap2payco/AfriCode-js', '_blank')"
            >
              Star on GitHub
            </af-button>
          </div>
        </af-hero>

        <af-section title="The Rhythm of a Crowd.">
          <af-grid min-width="300px" gap="30px">
            <af-card clickable>
              <h3>GitHub Discussions</h3>
              <p style="margin-bottom: 20px;">
                Share ideas and questions with Creotix Technologies maintainers and community
                contributors.
              </p>
              <div style="display: flex; gap: 10px; align-items: center;">
                <div
                  style="width: 10px; height: 10px; background: var(--brand-green); border-radius: 50%;"
                ></div>
                <span style="font-size: 0.9rem; color: var(--slate-400);"
                  >Community contributions welcome</span
                >
              </div>
            </af-card>

            <af-card clickable>
              <h3>Project Releases</h3>
              <p style="margin-bottom: 20px;">
                Follow repository releases for version notes and package changes.
              </p>
              <af-button
                variant="ghost"
                size="sm"
                onclick="window.open('https://github.com/tap2payco/AfriCode-js/releases', '_blank')"
                >View Releases &rarr;</af-button
              >
            </af-card>

            <af-card clickable>
              <h3>Issues &amp; Proposals</h3>
              <p style="margin-bottom: 20px;">
                Report issues and propose changes for maintainer review.
              </p>
              <af-button
                variant="ghost"
                size="sm"
                onclick="window.open('https://github.com/tap2payco/AfriCode-js/issues', '_blank')"
                >Open Issues &rarr;</af-button
              >
            </af-card>
          </af-grid>
        </af-section>

        <af-section variant="muted">
          <h2 style="font-size: 2rem; text-align: center; margin-bottom: 40px;">Get Involved</h2>

          <div
            style="max-width: 800px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;"
          >
            <af-card>
              <h3>Contribute</h3>
              <p>
                Read the contribution guide, open a focused pull request, and include the checks you
                ran.
              </p>
              <af-button
                variant="outline"
                size="sm"
                onclick="window.open('https://github.com/tap2payco/AfriCode-js/blob/main/CONTRIBUTING.md', '_blank')"
                >Read Contributing Guide</af-button
              >
            </af-card>
            <af-card>
              <h3>Report an issue</h3>
              <p>Share reproducible bugs or feature proposals in the AfriCode repository.</p>
              <af-button
                variant="outline"
                size="sm"
                onclick="window.open('https://github.com/tap2payco/AfriCode-js/issues', '_blank')"
                >Open Issues</af-button
              >
            </af-card>
          </div>
        </af-section>
      </main>
    `,
  });
}
