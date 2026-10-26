# Njia — a landing page built with AfriCode

A marketing site for **Njia** (Swahili: _route_, _way_), a **fictional** payment
orchestration company based in Mwanza, Tanzania.

Njia does not exist. The company, its metrics, its customers and its pricing are
invented. The point is the page: everything you see is rendered by AfriCode,
with no React, no build step, no CSS framework and no image assets.

## Run it

```bash
cd examples/landing-page
bun install
bun run dev        # http://localhost:3000
```

## What it proves

| Claim                               | How this page demonstrates it                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Component library is real           | 15 `af-*` components, all from `COMPONENT_SCHEMA.json`                                                                |
| Components actually hydrate         | All 15 attach a shadow root in the browser; lazy islands upgrade on scroll                                            |
| Pattern engine is real              | The Kente backdrop behind "Rails we route to" is generated at render time by `core/patterns.js` — no image file ships |
| It is full-stack, not a static page | `GET /api/status` is served by the same file-based router as the page                                                 |
| Server-side rendering works         | The page is rendered on Bun through `Layout()` and the `html` tagged template                                         |
| Theming works                       | Dark and light are driven by the `data-theme` token system                                                            |
| It is small                         | ~14 kB of HTML, no JS framework, no bundler in the project                                                            |

Components used: `af-navbar`, `af-hero`, `af-button`, `af-ui-stat`, `af-section`,
`af-feature-grid`, `af-card`, `af-badge`, `af-kanga-card`, `af-testimonial`,
`af-pricing-card`, `af-faq-accordion`, `af-cta-banner`, `af-footer`,
`af-theme-toggle`.

## What it deliberately does not do

This page does **not** use `LipaNambaJourney`, `AMLComplianceEngine` or the NIDA
payment path. Njia is a fictional company whose _marketing site_ is built with
AfriCode — AfriCode does not process its payments.

Those modules are scaffolds: they model the shape of a Bank of Tanzania payment
lifecycle but do not contact NIDA, TIPS or the FIU. See the Module status table
in the root [README](../../README.md). Building a demo that implied otherwise
would be the opposite of useful.

## Bugs this demo found

Dogfooding is the point. Building this page surfaced six real defects, all now
fixed:

1. **`create-africode --template website` returned HTTP 500 on first load.** An
   unescaped backtick in template prose closed the `html` literal.
2. **The tailwind starter crashed server-side**, importing `africode/...` from
   before the `@africode/core` rename.
3. **Every scaffolded app 404'd its own stylesheet.** The dev server served
   static files from the project root only, ignoring the `src/` layout its own
   templates ship.
4. **20 of 83 catalogued components were never registered** by
   `components/index.js`, so tags like `af-cta-banner` and `af-faq-accordion`
   rendered as inert unknown elements.
5. **`Layout()` loaded the unbundled SDK**, which imports bare specifiers no
   browser can resolve — so component registration aborted partway.
6. **`af-feature-grid` and `af-kanga-card` set white panels without a text
   colour**, making slotted content invisible on any dark page.

Nothing in that list was visible from the test suite. All six needed a real page
in a real browser.
