/**
 * Njia — landing page for a fictional payment orchestration company.
 *
 * Njia (Swahili: "route" / "way") is NOT a real company. It exists to
 * demonstrate what a production-shaped marketing site built entirely with
 * AfriCode looks like.
 *
 * What this page exercises:
 *   - 14 af-* Web Components from COMPONENT_SCHEMA.json
 *   - the procedural pattern engine (core/patterns.js) for backgrounds
 *   - server-side rendering through Layout() and the html tagged template
 *   - file-based routing, with a sibling API route at /api/status
 *   - the dark/light theme token system
 *
 * Deliberately NOT exercised: anything in core/lipa-namba-journey.js or
 * core/compliance.js. Njia is a fictional company whose *marketing site* is
 * built with AfriCode; AfriCode does not process its payments. The fintech
 * modules are scaffolds (see the Module status table in the root README).
 */

import { html, Layout } from '@africode/core';
import patterns from '@africode/core/core/patterns.js';

// Generated at render time — no image assets ship with this page.
const kente = patterns.generateKente({
  baseColor: '#0f2a24',
  accentColor: '#1eb53a',
  complexity: 3,
});

const rails = [
  { name: 'M-Pesa', market: 'Tanzania, Kenya', kind: 'Mobile money' },
  { name: 'Tigo Pesa', market: 'Tanzania', kind: 'Mobile money' },
  { name: 'Airtel Money', market: 'Tanzania, Uganda', kind: 'Mobile money' },
  { name: 'TIPS', market: 'Tanzania', kind: 'Instant payments' },
  { name: 'CRDB / NMB', market: 'Tanzania', kind: 'Bank transfer' },
  { name: 'Card schemes', market: 'Regional', kind: 'Visa, Mastercard' },
];

const features = [
  {
    title: 'One integration, every rail',
    body: 'Connect once. Njia routes each payment to the rail most likely to settle it, across mobile money, bank transfer and cards.',
  },
  {
    title: 'Automatic failover',
    body: 'When a provider degrades, traffic shifts to the next best route mid-flight. Your checkout does not notice.',
  },
  {
    title: 'Reconciliation that closes',
    body: 'Every attempt, retry and reversal is recorded against one reference, so finance closes the month without a spreadsheet.',
  },
  {
    title: 'Built for low bandwidth',
    body: 'A 14 kB checkout that works on 3G in Mwanza, not just on fibre in a demo.',
  },
  {
    title: 'Settlement you can forecast',
    body: 'Per-rail settlement windows surfaced up front, so you know when money lands before you take the payment.',
  },
  {
    title: 'Local support hours',
    body: 'Engineers in Mwanza and Nairobi, on East Africa Time, who have debugged these rails before.',
  },
];

const faqs = [
  {
    q: 'Which countries are live today?',
    a: 'Tanzania and Kenya are live. Uganda and Rwanda are in pilot with selected merchants.',
  },
  {
    q: 'How long does integration take?',
    a: 'Most teams are taking live payments in under a week using the hosted checkout. A direct API integration typically takes two to three weeks.',
  },
  {
    q: 'Do you hold our funds?',
    a: 'No. Njia orchestrates routing and reconciliation. Settlement happens directly between your provider and your bank.',
  },
  {
    q: 'What happens when a rail goes down?',
    a: 'Traffic reroutes automatically. You can also pin a rail per transaction if you need deterministic behaviour.',
  },
];

export function loader() {
  return {
    title: 'Njia — Payment orchestration for East Africa',
    description:
      'One integration for mobile money, bank transfer and cards across Tanzania, Kenya and Uganda. Built in Mwanza.',
  };
}

export default function LandingPage({ data }) {
  // The import map lets browser code use the short "africode" specifier.
  // It points at dist/ because the raw source imports bare specifiers (zod,
  // via validation.js) that a browser cannot resolve.
  const meta = html`
    <meta name="description" content="${data?.description || ''}" />
    <meta name="theme-color" content="#0b1120" />
    <link rel="stylesheet" href="/styles/main.css" />
    <script type="importmap">
      {
        "imports": {
          "africode": "/node_modules/@africode/core/dist/africode.js",
          "africode/components": "/node_modules/@africode/core/dist/components.js",
          "africode/": "/node_modules/@africode/core/"
        }
      }
    </script>
    <script type="module" src="/src/index.js"></script>
  `;

  return Layout({
    title: data?.title || 'Njia',
    meta,
    stylesheet: '/node_modules/@africode/core/styles/africanity.css',
    script: '/node_modules/@africode/core/dist/africode.js',
    children: html`
      <af-navbar theme="tanzania" logo="Njia" sticky>
        <a href="#how">How it works</a>
        <a href="#coverage">Coverage</a>
        <a href="#pricing">Pricing</a>
        <a href="#faq">FAQ</a>
        <af-theme-toggle></af-theme-toggle>
      </af-navbar>

      <aside class="demo-notice" role="note">
        Fictional demo: Njia is not a real provider. Metrics, testimonials, pricing, and listed rail
        coverage/statuses are illustrative; no payment rails are connected and no payments are
        processed.
      </aside>

      <af-hero
        title="Payments that find their way."
        subtitle="One integration for mobile money, bank transfer and cards across East Africa. Built in Mwanza, for the rails people actually use."
      >
        <div slot="actions">
          <af-button variant="primary" theme="tanzania" size="lg">Start integrating</af-button>
          <af-button variant="ghost" theme="tanzania" size="lg">Talk to an engineer</af-button>
        </div>
      </af-hero>

      <section class="stats" aria-label="Service metrics">
        <af-ui-stat label="Routing uptime" value="99.95%" delta="90 days" trend="up"></af-ui-stat>
        <af-ui-stat
          label="Median authorisation"
          value="1.9s"
          delta="all rails"
          trend="up"
        ></af-ui-stat>
        <af-ui-stat
          label="Rails connected"
          value="12"
          delta="3 markets"
          trend="neutral"
        ></af-ui-stat>
        <af-ui-stat label="Checkout weight" value="14 kB" delta="gzipped" trend="up"></af-ui-stat>
      </section>

      <af-section title="Why teams route through Njia" id="how">
        <af-feature-grid columns="3">
          ${features.map(
            (f) => html`
              <div class="feature-card">
                <h3>${f.title}</h3>
                <p>${f.body}</p>
              </div>
            `
          )}
        </af-feature-grid>
      </af-section>

      <af-section title="Rails we route to" id="coverage">
        <div class="rails" style="background-image: url('${kente}');">
          <div class="rails-inner">
            ${rails.map(
              (r) => html`
                <af-card theme="tanzania" variant="outlined">
                  <h3>${r.name}</h3>
                  <p>${r.kind}</p>
                  <af-badge slot="footer" variant="tanzania" size="sm">${r.market}</af-badge>
                </af-card>
              `
            )}
          </div>
        </div>
      </af-section>

      <af-section title="From Mwanza, for the continent">
        <af-kanga-card
          theme="tanzania"
          proverb="Haraka haraka haina baraka."
          proverb-translation="Hurry hurry has no blessing."
        >
          <h3>We build for the network you have, not the one in the brochure.</h3>
          <p>
            Njia started in Mwanza because that is where the hard cases are: intermittent
            connectivity, five rails per market, and a customer who will abandon a checkout that
            takes four seconds. Anything that survives here works anywhere.
          </p>
        </af-kanga-card>
      </af-section>

      <af-section title="What merchants say">
        <div class="quotes">
          <af-testimonial author="Asha Mwinyi" role="Head of Payments" company="Ziwa Retail">
            We cut failed checkouts by a third in the first month, mostly because failover stopped
            sending customers back to the start.
          </af-testimonial>
          <af-testimonial author="Daniel Otieno" role="CTO" company="Boda Logistics">
            Reconciliation used to take four people three days. It now closes itself and we argue
            about other things.
          </af-testimonial>
        </div>
      </af-section>

      <af-section title="Pricing" id="pricing">
        <div class="pricing">
          <af-pricing-card title="Starter" price="Free" frequency="up to 500 payments / month">
            <ul>
              <li>Hosted checkout</li>
              <li>Two rails</li>
              <li>Community support</li>
            </ul>
            <af-button slot="action" variant="secondary" theme="tanzania">Start free</af-button>
          </af-pricing-card>

          <af-pricing-card title="Growth" price="1.4%" frequency="per settled payment" highlight>
            <ul>
              <li>All rails, automatic failover</li>
              <li>Reconciliation exports</li>
              <li>Support on East Africa Time</li>
            </ul>
            <af-button slot="action" variant="primary" theme="tanzania">Choose Growth</af-button>
          </af-pricing-card>

          <af-pricing-card title="Scale" price="Custom" frequency="volume pricing">
            <ul>
              <li>Dedicated routing rules</li>
              <li>Settlement forecasting</li>
              <li>Named engineer</li>
            </ul>
            <af-button slot="action" variant="secondary" theme="tanzania">Contact sales</af-button>
          </af-pricing-card>
        </div>
      </af-section>

      <af-section title="Questions" id="faq">
        <af-faq-accordion>
          ${faqs.map(
            (f) => html`
              <details>
                <summary>${f.q}</summary>
                <p>${f.a}</p>
              </details>
            `
          )}
        </af-faq-accordion>
      </af-section>

      <div class="cta-wrap">
        <af-cta-banner
          title="Route your first payment this week."
          subtitle="Sandbox keys are issued instantly. No call required."
          cta-text="Get sandbox keys"
        ></af-cta-banner>
      </div>

      <af-footer company="Njia" year="2026">
        <span slot="description"> Payment orchestration for East Africa. Mwanza, Tanzania. </span>
        <span slot="links">
          <a href="#how">How it works</a>
          <a href="#coverage">Coverage</a>
          <a href="#pricing">Pricing</a>
        </span>
        <span slot="resources">
          <a href="/api/status">Service status</a>
          <a href="#faq">FAQ</a>
        </span>
        <span slot="legal">
          Njia is a fictional company. This page is a demo of the AfriCode framework.
        </span>
      </af-footer>

      <p class="built-with">
        Built with <strong>AfriCode</strong> — 15 af-* components, patterns generated at render
        time, server-rendered on Bun. No image assets, no build step.
      </p>
    `,
  });
}
