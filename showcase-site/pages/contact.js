import { html, Layout } from 'africode';
import '../components/index.js';

export default function ContactPage() {
  return Layout({
    title: 'Contact Us - AfriCode',
    children: html`
      <af-navbar logo="AfriCode" theme="dark">
        <a href="/">Home</a>
        <a href="/docs">Docs</a>
        <a href="/about">About</a>
        <a href="/community">Community</a>
        <a href="/performance">Performance</a>
        <a href="/contact" class="active">Contact</a>
      </af-navbar>

      <main style="padding-top: 80px;">
        <af-hero
          title="Let's Talk."
          subtitle="Have a question about the framework? Want to collaborate? We are listening."
        ></af-hero>

        <af-section>
          <div
            style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: start;"
          >
            <af-card style="border: 1px solid var(--border-color);">
              <h2>Contact Creotix Technologies</h2>
              <p style="color: var(--text-muted); line-height: 1.6;">
                For product questions, partnerships, or framework support, contact the team by
                email.
              </p>
              <af-button
                variant="primary"
                onclick="window.location.href='mailto:info@creotix.co.tz'"
                >Email Creotix Technologies</af-button
              >
            </af-card>

            <!-- Info Column -->
            <div style="display: flex; flex-direction: column; gap: 30px;">
              <div>
                <h3 style="color: var(--text-main); font-size: 1.2rem; margin-bottom: 10px;">
                  Office
                </h3>
                <p style="color: var(--text-muted); line-height: 1.6; margin: 0;">
                  <strong>Creotix Technologies</strong><br />
                  The team behind AfriCode
                </p>
              </div>

              <div>
                <h3 style="color: var(--text-main); font-size: 1.2rem; margin-bottom: 10px;">
                  Email
                </h3>
                <a
                  href="mailto:info@creotix.co.tz"
                  style="color: var(--brand-gold); text-decoration: none; font-size: 1.1rem;"
                  >info@creotix.co.tz</a
                >
              </div>

              <div
                style="background: rgba(30, 41, 59, 0.5); border: 1px solid var(--border-color); padding: 24px; border-radius: var(--radius-lg);"
              >
                <h3 style="margin-top: 0; color: var(--brand-green);">Community Support</h3>
                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 16px;">
                  For technical issues, include a reproducible example in the AfriCode GitHub issue
                  tracker.
                </p>
                <af-button
                  variant="secondary"
                  size="sm"
                  onclick="window.open('https://github.com/tap2payco/AfriCode-js/issues', '_blank')"
                >
                  Open GitHub Issues
                </af-button>
              </div>
            </div>
          </div>
        </af-section>
      </main>
    `,
  });
}
