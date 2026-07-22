import { Layout, html } from '../core/html.js';
import patterns from '../core/patterns.js';

const pillars = [
  {
    title: 'Bun-native runtime',
    body: 'Single-runtime dev, build, and test loops keep the feedback loop tight.',
    detail: 'Bun.serve, Bun.build, Bun.test',
    accent: '#1EB53A',
  },
  {
    title: 'Guarded extensibility',
    body: 'Plugins register through a strict contract with a stable snapshot for tooling.',
    detail: 'Protected hooks and CLI commands',
    accent: '#FCD116',
  },
  {
    title: 'A2UI contract',
    body: 'AI output stays inside the approved component surface instead of raw markup.',
    detail: 'Whitelisted components only',
    accent: '#38BDF8',
  },
  {
    title: 'Fintech-ready flows',
    body: 'Compliance, NIDA, and payment paths are first-class instead of afterthoughts.',
    detail: 'AML, TIPS, identity checks',
    accent: '#F97316',
  },
];

const proofPoints = [
  { label: 'Startup target', value: '5ms class' },
  { label: 'Unit coverage', value: '446 pass' },
  { label: 'Integration coverage', value: '56 pass' },
  { label: 'Build status', value: 'Green' },
];

const showcasePattern = patterns.generateKente({
  size: 220,
  primaryColor: '#1EB53A',
  secondaryColor: '#0f172a',
  accentColor: '#FCD116',
});

const ribbonPattern = patterns.generateNdebelePaint({
  size: 260,
  primaryColor: '#1d4ed8',
  secondaryColor: '#0f172a',
  accentColor: '#f97316',
});

export default function ShowcasePage() {
  return Layout({
    title: 'Showcase - AfriCode',
    children: html`
      <style>
        :root {
          --showcase-bg: #07111f;
          --showcase-panel: rgba(15, 23, 42, 0.72);
          --showcase-border: rgba(148, 163, 184, 0.18);
          --showcase-text: #e2e8f0;
          --showcase-muted: #94a3b8;
        }

        body {
          margin: 0;
          background:
            radial-gradient(circle at top left, rgba(30, 181, 58, 0.18), transparent 32%),
            radial-gradient(circle at top right, rgba(252, 209, 22, 0.16), transparent 28%),
            linear-gradient(180deg, #0b1324 0%, var(--showcase-bg) 52%, #050b14 100%);
          color: var(--showcase-text);
          font-family: Inter, system-ui, sans-serif;
        }

        .showcase-shell {
          max-width: 1240px;
          margin: 0 auto;
          padding: 28px 20px 64px;
        }

        .hero {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(320px, 0.8fr);
          gap: 24px;
          align-items: stretch;
          min-height: 72vh;
          padding-top: 16px;
        }

        .hero-copy {
          position: relative;
          overflow: hidden;
          border: 1px solid var(--showcase-border);
          border-radius: 8px;
          padding: 36px;
          background:
            linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(15, 23, 42, 0.72)),
            url('${showcasePattern}');
          background-size: cover;
        }

        .eyebrow {
          margin: 0 0 14px;
          color: #fcd116;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          font-size: 0.75rem;
        }

        h1 {
          margin: 0;
          max-width: 12ch;
          font-size: clamp(3rem, 7vw, 5.5rem);
          line-height: 0.96;
          letter-spacing: 0;
        }

        .lede {
          max-width: 56ch;
          margin: 22px 0 0;
          color: var(--showcase-muted);
          font-size: 1.05rem;
          line-height: 1.65;
        }

        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 28px;
        }

        .cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 46px;
          padding: 0 18px;
          border-radius: 8px;
          background: #fcd116;
          color: #07111f;
          font-weight: 700;
          text-decoration: none;
        }

        .cta.secondary {
          background: transparent;
          color: #e2e8f0;
          border: 1px solid var(--showcase-border);
        }

        .hero-side {
          display: grid;
          gap: 16px;
        }

        .panel {
          border: 1px solid var(--showcase-border);
          border-radius: 8px;
          background: var(--showcase-panel);
          backdrop-filter: blur(14px);
          overflow: hidden;
        }

        .panel-top {
          min-height: 190px;
          background:
            linear-gradient(180deg, rgba(5, 11, 20, 0.22), rgba(5, 11, 20, 0.72)),
            url('${ribbonPattern}');
          background-size: cover;
          border-bottom: 1px solid var(--showcase-border);
        }

        .panel-body {
          padding: 20px;
        }

        .proof-grid,
        .pillar-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 16px;
        }

        .section {
          margin-top: 28px;
        }

        .section h2 {
          margin: 0 0 14px;
          font-size: 1.05rem;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          color: #cbd5e1;
        }

        .metric,
        .pillar {
          border: 1px solid var(--showcase-border);
          border-radius: 8px;
          padding: 18px;
          background: rgba(15, 23, 42, 0.8);
        }

        .metric strong {
          display: block;
          font-size: 1.5rem;
          margin-bottom: 4px;
          color: #fff;
        }

        .metric span,
        .pillar p {
          color: var(--showcase-muted);
        }

        .pillar {
          min-height: 170px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .pillar h3 {
          margin: 0;
          font-size: 1rem;
          color: #fff;
        }

        .accent {
          width: 42px;
          height: 4px;
          border-radius: 999px;
          background: var(--accent);
        }

        .workflow {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 16px;
        }

        .step {
          border: 1px solid var(--showcase-border);
          border-radius: 8px;
          padding: 18px;
          background: rgba(2, 6, 23, 0.64);
        }

        .step small {
          display: block;
          margin-bottom: 10px;
          color: #fcd116;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .footer {
          margin-top: 32px;
          padding-top: 18px;
          border-top: 1px solid var(--showcase-border);
          display: flex;
          flex-wrap: wrap;
          gap: 12px 18px;
          justify-content: space-between;
          align-items: center;
        }

        .footer nav {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
        }

        a {
          color: #bfdbfe;
          text-decoration: none;
        }

        a:hover {
          text-decoration: underline;
        }

        @media (max-width: 920px) {
          .hero {
            grid-template-columns: 1fr;
            min-height: auto;
          }
        }
      </style>

      <main class="showcase-shell">
        <section class="hero">
          <div class="hero-copy">
            <p class="eyebrow">AfriCode Showcase</p>
            <h1>Built to feel native, fast, and worth remembering.</h1>
            <p class="lede">
              This is the framework showing its hand: Bun-native runtime primitives, Web Component islands,
              A2UI-safe rendering, and fintech-ready flows living in one coherent surface.
            </p>

            <div class="actions">
              <a class="cta" href="/playground">Open Playground</a>
              <a class="cta secondary" href="/docs">Read the Docs</a>
            </div>
          </div>

          <div class="hero-side">
            <div class="panel">
              <div class="panel-top"></div>
              <div class="panel-body">
                <strong style="display:block; margin-bottom: 6px;">Framework posture</strong>
                <p style="margin: 0; color: var(--showcase-muted); line-height: 1.6;">
                  Small core, strong boundaries, live routes, and component surfaces that stay readable under pressure.
                </p>
              </div>
            </div>

            <div class="proof-grid">
              ${proofPoints.map(
                (item) => html`
                  <div class="metric">
                    <strong>${item.value}</strong>
                    <span>${item.label}</span>
                  </div>
                `
              )}
            </div>
          </div>
        </section>

        <section class="section">
          <h2>Why It Stands Out</h2>
          <div class="pillar-grid">
            ${pillars.map(
              (pillar) => html`
                <article class="pillar" style="--accent: ${pillar.accent};">
                  <div class="accent"></div>
                  <h3>${pillar.title}</h3>
                  <p>${pillar.body}</p>
                  <span style="color: ${pillar.accent}; font-size: 0.82rem;">${pillar.detail}</span>
                </article>
              `
            )}
          </div>
        </section>

        <section class="section">
          <h2>What A User Sees</h2>
          <div class="workflow">
            <div class="step">
              <small>1. Discover</small>
              <strong>Homepage, docs, playground, showcase.</strong>
              <p style="color: var(--showcase-muted); line-height: 1.6;">
                The first impression is already the product surface, not a marketing layer on top.
              </p>
            </div>
            <div class="step">
              <small>2. Build</small>
              <strong>Page routes, components, and patterns.</strong>
              <p style="color: var(--showcase-muted); line-height: 1.6;">
                Everything is composed from the same primitives the framework itself uses.
              </p>
            </div>
            <div class="step">
              <small>3. Trust</small>
              <strong>Versioned plugin contracts and A2UI safety.</strong>
              <p style="color: var(--showcase-muted); line-height: 1.6;">
                The framework keeps sharp edges visible, which makes extension feel deliberate rather than brittle.
              </p>
            </div>
          </div>
        </section>

        <div class="footer">
          <p style="margin: 0; color: var(--showcase-muted);">
            Next stop: use the docs and playground to extend the framework with your own app surface.
          </p>
          <nav>
            <a href="/">Home</a>
            <a href="/docs">Docs</a>
            <a href="/playground">Playground</a>
          </nav>
        </div>
      </main>
    `,
  });
}
