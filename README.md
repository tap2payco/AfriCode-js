# 🌍 AfriCode v5 — The Design System of Sovereignty

> **Autonomous Framework for African Digital Economy**  
> Bridging AI safety, fintech compliance, and cultural heritage through high-performance web architecture.

![Version: 5.0.15](https://img.shields.io/badge/Version-5.0.15-green.svg)
![Status: Beta](https://img.shields.io/badge/Status-Beta-yellow.svg)
![Fintech modules: Scaffold](https://img.shields.io/badge/Fintech%20modules-Scaffold-red.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

## Overview

AfriCode v5 is a full-stack framework that "owns" the application lifecycle. Built on the **Bun runtime**, it provides AI-safe component generation, file-based routing, reactive state, SSR and HMR for the African digital economy.

> ### ⚠️ Maturity: beta, and the fintech modules are not usable yet
>
> **The web framework is usable.** Routing, reactive state, the 83-component
> library, SSR, HMR, the SQLite ORM, WebSocket, middleware, session auth
> (Argon2id + HttpOnly cookies), CSRF and rate limiting are implemented and
> covered by 635 tests.
>
> **The fintech compliance modules are scaffolding, not integrations.**
> `LipaNambaJourney`, `AMLComplianceEngine` and the NIDA payment path implement
> the _shape_ of a BoT payment lifecycle — step sequencing, Zod validation,
> regulatory limit arithmetic — but they do not talk to NIDA, TIPS or the FIU.
> Those methods now throw unless you pass `mockCompliance: true`, so you cannot
> deploy them by accident. **Do not build a product that moves money or
> verifies identity on them yet.** See [Module status](#-module-status).
>
> `NIDACIGMiddleware` is the most complete: real Ed25519 signing and response
> verification over real HTTP. It has not been tested against a live CIG
> endpoint, and `LipaNambaJourney` does not yet use it.

### Strategic Vision: From Tanzania to the Continent

Following the rollout framework, AfriCode v5 implements a phased Pan-African expansion:

- **Phase 1 (Months 1-4)**: Silicon Dar foundation with TIPS integration
- **Phase 2 (Months 5-9)**: East African Corridor (Kenya, Uganda, Rwanda)
- **Phase 3 (Months 10-15)**: West African Hub (Nigeria, Ghana)
- **Phase 4 (Months 16-24)**: Continental governance and sustainability

## ✨ Autonomous Features

### 🤖 AI-Safe Architecture (A2UI Protocol)

- **Robot-First Manifest**: Machine-readable component catalog prevents hallucinations
- **Ethnomathematical Patterns**: Procedural generation of Kente, Ndebele, Shuka motifs
- **Schema Validation**: Pre-approved components with usage hints and constraints

### 🔐 Fintech Compliance (scaffold — see [Module status](#-module-status))

- **NIDA CIG Bridge**: Ed25519 request signing and response verification, VPN tunnel
  support. Implemented; untested against a live CIG endpoint.
- **TIPS Integration**: _Not implemented._ The payment journey models the BoT
  flow but submits nothing to TIPS.
- **AML/FIU Reporting**: Risk scoring and rule evaluation are implemented and run
  locally. Filing reports with the FIU is _not implemented_.

### ⚡ Zero-Downtime Infrastructure

- **File-Based Routing**: Automatic `/pages` to URL mapping with dynamic routes
- **Enhanced HMR**: Session preservation during hot reloads
- **Bun-Native Runtime**: ~66 ms cold start with WebSocket orchestration

### 🎨 Cultural Resonance

- **83 Web Components**: African-themed UI elements with cultural semiotics
- **Procedural SVG Engine**: Fractal geometry for traditional patterns
- **Mobile-First Design**: Optimized for African connectivity constraints
- **Native UI Kit**: Shadcn-style Web Components like `af-ui-button`, `af-ui-card`, and `af-ui-input` for consistent app UI

## 📋 Module status

What is actually implemented, as of 5.0.15. "Scaffold" means the code models
the flow but does not perform it.

| Module                                           | Status                     | Notes                                                                                                                                          |
| ------------------------------------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/state.js`, `core/store.js`                 | ✅ Implemented             | Proxy reactivity, signals, effects                                                                                                             |
| `core/router.js`, `core/file-router.js`          | ✅ Implemented             | File-based routes, dynamic + catch-all                                                                                                         |
| `core/html.js`                                   | ✅ Implemented             | Tagged template with XSS escaping                                                                                                              |
| `components/` (83 elements)                      | ✅ Implemented             | Catalogued in `COMPONENT_SCHEMA.json`                                                                                                          |
| `core/patterns.js`                               | ✅ Implemented             | 32 procedural SVG generators                                                                                                                   |
| `core/db.js`, `core/db-advanced.js`              | ✅ Implemented             | Bun.SQLite, QueryBuilder, migrations                                                                                                           |
| `core/server/auth.js`                            | ✅ Implemented             | Argon2id, HttpOnly + SameSite=Strict sessions                                                                                                  |
| `core/server/csrf.js`, `rate-limit.js`           | ✅ Implemented             | Double-submit CSRF, token bucket                                                                                                               |
| `core/hmr.js`, `core/enhanced-hmr.js`            | ✅ Implemented             | File watching, WebSocket reload                                                                                                                |
| `core/websocket.js`, `core/middleware.js`        | ✅ Implemented             | Rooms, presence, heartbeats, pipeline                                                                                                          |
| `core/a2ui-extract.js`, `a2ui-schema-manager.js` | ✅ Implemented             | Manifest generation + validation                                                                                                               |
| `core/nida-cig-middleware.js`                    | ⚠️ Implemented, unverified | Real Ed25519 signing/verification over HTTP. Never run against a live NIDA CIG endpoint.                                                       |
| `core/compliance.js` (risk scoring)              | ⚠️ Partial                 | Scoring and rules run locally; **FIU filing is not implemented** and throws without `mockReporting: true`                                      |
| `core/lipa-namba-journey.js`                     | ❌ Scaffold                | Step sequencing, validation and BoT limit arithmetic only. **No NIDA, no TIPS, no FIU, no persistence.** Throws without `mockCompliance: true` |
| `core/request-analytics.js`                      | ❌ Partial                 | Accepts `logSuspicious`, `logAfricanTraffic`, `fraudDetection`, `suspiciousPatterns` but does not act on them                                  |

### If you are building on this

- **A web app, dashboard or content site** — go ahead. That's what the
  implemented half covers.
- **Anything that moves money, verifies identity, or carries a regulatory
  reporting duty** — not yet. The scaffolds will refuse to run by default
  rather than return a fake success, but refusing is not the same as working.
  Treat the fintech surface as a design you can review, not an integration you
  can ship.

### What's missing before the fintech modules are real

1. A TIPS client, and a decision on settlement/reconciliation semantics
2. `LipaNambaJourney` wired to `NIDACIGMiddleware` instead of its own stub
3. Durable payment state (currently an in-memory `Map`, lost on restart)
4. An FIU client and a job queue for the 24-hour reporting window
5. Daily/monthly transaction totals read from a real store, so limit checks mean something
6. Verification against live NIDA CIG and TIPS sandboxes

## 🚀 Quick Start

### Create Autonomous Project

```bash
# Install globally via NPM
npm install -g @africode/core

# Create new project
create-africode my-app
cd my-app

# Install dependencies
bun install

# Start autonomous development server
bun run dev
```

### Project Structure (Autonomous)

```
my-app/
├── src/
│   ├── server.ts          # Autonomous server entry
│   ├── pages/             # File-based routes
│   │   ├── index.ts       # Home page
│   │   └── api/           # API routes
│   ├── components/        # Custom components
│   └── core/              # Framework extensions
├── public/                # Static assets
├── package.json           # NPM configuration
├── tsconfig.json          # TypeScript config
└── catalog.json           # A2UI component manifest
```

### AI-Safe Development

The published package includes the agent guidance files so AI assistants can discover the framework rules when the package is installed. These files are bundled as [AGENTS.md](AGENTS.md) and [AGENT_INSTRUCTIONS.md](AGENT_INSTRUCTIONS.md).

```typescript
// pages/index.ts
import { html } from '@africode/core';

export default function Home() {
  return html`
    <af-app>
      <af-navbar>
        <h1 slot="brand">My AfriCode App</h1>
      </af-navbar>

      <main>
        <af-hero>
          <h1>AI-Safe Fintech</h1>
          <p>Built with cultural patterns</p>
          <af-kente-pattern complexity="3"></af-kente-pattern>
        </af-hero>
      </main>
    </af-app>
  `;
}
```

## 🏗️ Architecture

### Core Modules

> Status mirrors [Module status](#-module-status), which is canonical.
> Do not change one table without the other.

| Module                        | Purpose               | Status                                                |
| ----------------------------- | --------------------- | ----------------------------------------------------- |
| `src/index.ts`                | Main framework entry  | ✅ Complete                                           |
| `core/a2ui-schema-manager.js` | AI component catalog  | ✅ Enhanced                                           |
| `core/nida-cig-middleware.js` | Identity verification | ⚠️ Implemented, never run against a live CIG endpoint |
| `core/lipa-namba-journey.js`  | Payment primitives    | ❌ Scaffold — submits nothing to TIPS, no NIDA call   |
| `core/file-router.js`         | File-based routing    | ✅ Dynamic routes                                     |
| `core/enhanced-hmr.js`        | Zero-downtime HMR     | ✅ Session preservation                               |

### Cloud Infrastructure

#### AMD AI Cloud (Intelligence Layer)

- **MI300X GPUs**: 192GB HBM3 for LLM inference
- **$100 Credits**: 200 hours on RunPod community cloud
- **AfriCode-Coder Model** _(planned, not yet built)_: a model to be fine-tuned on Tanzanian fintech regulation

#### Alibaba Cloud (Asset Layer)

- **Model Studio**: Qwen3-Max for complex reasoning
- **Free Tier**: 1M tokens for initial rollout
- **Batch Inference**: 50% cost reduction for production

## 🔧 CLI Commands

```bash
# Development
africode dev              # Start dev server with HMR
africode build            # Production build
africode lint             # Code quality checks

# AI Integration
africode generate a2ui    # Update component catalog
africode generate patterns # Regenerate cultural patterns

# Fintech
africode migrate          # Run database migrations
africode audit            # Security and compliance audit
```

## 🎭 Ethnomathematical Patterns

AfriCode v5 incorporates traditional African geometric principles:

### Kente Weaving (Glide Reflection)

```javascript
import { generateKente } from '@africode/core';

const pattern = generateKente({
  baseColor: '#8B4513',
  accentColor: '#DAA520',
  complexity: 3,
});
```

### Ndebele Fractals (Recursive Geometry)

```javascript
const ndebele = generateNdebele({
  recursionDepth: 4,
  symmetry: 'rotational',
  colors: ['#FF6B6B', '#4ECDC4', '#45B7D1'],
});
```

## 🔒 Fintech Compliance

> These APIs exist and their shapes are stable, but see
> [Module status](#-module-status) before building on them. NIDA signing is
> real; TIPS submission, FIU screening and AML filing are not implemented.

### NIDA Identity Verification

Signs requests with Ed25519 and verifies NIDA's response signature. Requires a
real Ed25519 keypair in PKCS#8/SPKI PEM form — it will refuse to sign rather
than send an unsigned request.

```typescript
import { NIDACIGMiddleware } from '@africode/core/core/nida-cig-middleware.js';

const nida = new NIDACIGMiddleware({
  clientId: process.env.NIDA_CLIENT_ID,
  privateKeyPem: process.env.NIDA_PRIVATE_KEY, // your Ed25519 key
  publicKeyPem: process.env.NIDA_PUBLIC_KEY, // your certificate
  nidaPublicKeyPem: process.env.NIDA_SERVER_KEY, // NIDA's key, to verify responses
  vpnConfig: { enabled: true },
  endpoint: 'https://api.nida.go.tz/cig',
});

// Throws if the response signature does not verify (possible MITM)
const result = await nida.verifyNIN('12345678901234567890', 'PIN');
```

### TIPS Payment Processing — scaffold only

`executeFullJourney` runs the step sequence, validates the request and applies
BoT limits. It does **not** contact NIDA, TIPS or the FIU, and does not persist
payment state. It therefore throws unless you opt into the development stubs:

```typescript
import { LipaNambaJourney } from '@africode/core';

// Default: every unimplemented integration throws, with the reason.
const journey = new LipaNambaJourney();

// Development only. Returns success without performing any check, and the
// transaction id is MOCK_TIPS_-prefixed so it cannot be mistaken for real.
const dev = new LipaNambaJourney({ mockCompliance: true });

const payment = await dev.executeFullJourney(
  {
    merchantId: 'MERCHANT_001',
    customerPhone: '255712345678',
    amount: 50000,
    description: 'Order',
  },
  { nin: '12345678901234567890', pin: '1234' },
  { code: 'OTP_CODE' }
);
// => { ok: true, transactionId: 'MOCK_TIPS_...', status: 'COMPLETED', steps: [...] }
```

## 🌐 Pan-African Expansion

### Phase 1: Tanzania Foundation (in progress)

- **TIPS Integration**: planned — payment submission not yet implemented
- **NIDA Compliance**: signing layer built, not yet verified against live CIG
- **Cultural Patterns**: ✅ Swahili language support and 32 pattern generators

### Phase 2: East African Corridor

- **PAPSS Bridge**: Cross-border settlement
- **Regional Hubs**: Nairobi, Kampala, Kigali
- **Agri-Fintech**: Supply chain integration

### Phase 3: West African Powerhouse

- **NIBSS Integration**: Nigerian payment systems
- **Kente Patterns**: Ghanaian cultural motifs
- **Enterprise Adoption**: Large corporate clients

## 🤝 Community

AfriCode is built in the open, by and for African developers. You don't need to
be an expert to help. Ways to get involved:

- **Code**: pick an issue labelled `good first issue`
- **Design**: add to the cultural patterns library
- **Docs and translation**: Kiswahili and other African languages are welcome
- **Testing**: try AfriCode on real phones and slow networks, and report what breaks

Start with [CONTRIBUTING.md](CONTRIBUTING.md). Questions and ideas go in
[GitHub Discussions](https://github.com/tap2payco/AfriCode-js/discussions).

### Hubs and meetups

We'd love to see AfriCode sessions at tech hubs and developer groups across the
continent, from Dar es Salaam to Nairobi, Lagos and beyond. If you run a hub or a
meetup and want to host one, start a Discussion.

## 📊 Performance

Measured, not aspirational. Reproduce with:

```bash
bun run bench:startup                      # SDK import cost
bun run bench:startup -- --app ../my-app   # plus launch-to-first-response
```

| Metric            | Measured                    | How                                                     |
| ----------------- | --------------------------- | ------------------------------------------------------- |
| SDK cold import   | **~25 ms** median           | `import '@africode/core'` in a fresh process            |
| Server ready      | **~66 ms** median           | `bun run dev` launch → first HTTP 200, scaffolded app   |
| Client bundle     | **382 kB raw / 93 kB gzip** | `dist/africode.js`, the single entry `Layout()` injects |
| Components bundle | **363 kB raw / 88 kB gzip** | `dist/components.js`                                    |
| Tests             | **694 passing**             | `bun test`                                              |

On Bun 1.4.4 / Linux x64, 5 samples each, median reported. Your numbers will
differ with hardware and app size; the script prints min and max so you can
see the spread.

A previous version of this README claimed `<5ms` startup. That figure was a
design target that was never measured and is roughly an order of magnitude
off. The real number is still fast for a full-stack framework — the point of
publishing the script is that you no longer have to take our word for it.

Not yet measured, so not claimed: Lighthouse scores, and any throughput
figure for TIPS or NIDA. The fintech modules are scaffolding and do not
contact those systems at all — see the Module status table above.

## 📚 Documentation

- [Framework Guide](AFRICODE_FRAMEWORK_GUIDE.md)
- [Architecture](ARCHITECTURE.md)
- [Component Catalog](COMPONENT_SCHEMA.json)
- [Database](docs/DATABASE.md)
- [Security](docs/SECURITY.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Plugins](docs/PLUGINS.md)
- [Cultural Patterns](docs/patterns/)
- [Compliance notes](docs/compliance/)

## 🤝 Contributing

We welcome contributions that align with our Pan-African vision:

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure AI-safety compliance
5. Submit a pull request

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and details.

## 📄 License

MIT. Use it in anything, including closed-source and commercial products, with
no obligation to open-source your own code. See [LICENSE](LICENSE).

## 🌟 Standards and references

AfriCode is an independent project. It is **not** affiliated with, endorsed
by, or supported by any of the institutions below. They are listed because the
framework is designed against their published specifications:

- **Bank of Tanzania** — TIPS instant payment standards
- **National Identification Authority (NIDA)** — CIG identity verification
- **Financial Intelligence Unit (FIU)** — AML reporting obligations
- **African Export-Import Bank** — PAPSS, as a future integration target

To be unambiguous: the fintech modules do not contact TIPS, NIDA, the FIU or
PAPSS. They model the shape of those flows and throw rather than fake success.
See the Module status table above.

Developed on **AMD AI Cloud** and **Alibaba Cloud** free tiers.

---

**"Designed for Tanzanians by Tanzanians, Built for Africans by Africans"**

🇹🇿🇰🇪🇺🇬🇷🇼🇳🇬🇬🇭🇿🇦🇲🇦

### Local Development (Framework Contributors)

If you are developing the framework itself:

1. Clone and navigate to the framework directory
2. Register the link: `bun link`
3. Use in another project: `bun link africode`
4. Run validation: `bun scripts/validate-fresh-install.js`

### Usage (SDK)

Import the core SDK to generate patterns, use the state engine, or handle routing:

```javascript
import { patterns, store, components } from 'africode';
import { FileSystemRouter } from 'africode/core/router.js';

// Generate a Maasai Shuka pattern
const shukaPattern = patterns.generateShuka();
document.body.style.backgroundImage = `url("${shukaPattern}")`;

// Use Global State
store.ui.theme = 'tanzania';
store.ui.theme; // 'tanzania' - triggers effects on change

// Use File-Based Routing
const router = new FileSystemRouter('./pages');
const route = await router.matchRoute('/users/123');
// { page, params: { id: '123' }, path: '/users/[id]' }
```

### Usage (Authentication)

AfriCode includes built-in session-based authentication:

```javascript
// API endpoints (automatically available)
POST / api / auth / register; // { email, username, password, fullname }
POST / api / auth / login; // { email/username, password }
POST / api / auth / logout; // Clears session
GET / api / auth / me; // Current user (requires session)
POST / api / auth / refresh; // Extend session expiry
```

Passwords are hashed with **Argon2id** (built into Bun), sessions use **HttpOnly** cookies with **SameSite=Strict** protection.

### Usage (UI Components)

Simply import the components to register them as Custom Elements:

```javascript
import 'africode/components';
```

Then use them in your HTML:

```html
<af-navbar theme="tanzania" logo="My App"></af-navbar>

<af-kanga-card proverb="Haraka haraka haina baraka.">
  <h3>Project Title</h3>
  <p>Content goes here...</p>
</af-kanga-card>

<af-button onclick="handleClick()">Click Me</af-button>
```

### Native AfriCode UI Kit

AfriCode now includes a native UI kit with shadcn-inspired Web Components for rapid interface design. The Tailwind starter demonstrates the new UI kit using components like `af-ui-button`, `af-ui-card`, `af-ui-input`, `af-ui-badge`, and `af-ui-switch` in a Shadow DOM-friendly workflow.

All `af-`, `af-ui-`, and `af-dashboard-` components are distributed together in the same `@africode/core` package, so they share theme, styles, registry, and versioning.

The library is optimized for consistent spacing, elevation, and interactive states across theme-aware apps.

Use the Tailwind starter template for a ready-made UI experience:

```bash
create-africode my-app --template starter-tailwind
cd my-app
bun install
bun run dev
```

Example usage:

```html
<af-ui-card variant="outlined" clickable>
  <h3>Actionable Panel</h3>
  <p>Build data-driven experiences with native AfriCode UI components.</p>
  <af-ui-badge variant="success" pill>Ready</af-ui-badge>
</af-ui-card>

<af-ui-input label="Email" placeholder="you@example.com"></af-ui-input>
<af-ui-switch checked></af-ui-switch>
<af-ui-button variant="primary">Submit</af-ui-button>
```

## ⚙️ Development

### Hot Module Replacement (HMR)

During `bun run dev`, any file changes trigger automatic browser refresh. This provides **5-10x faster iteration** compared to manual reloads:

```bash
bun run dev
# Edit a file → browser updates instantly
```

HMR is smart about what to reload:

- `.js` files: Full page reload
- `.css` files: Incremental style update
- `.html` files: DOM refresh

### File-Based Routing

Create files in `pages/` and they automatically become routes:

```
pages/
  index.js          → /
  about.js          → /about
  users/
    [id].js         → /users/123
  api/
    users.js        → POST /api/users
    [...rest].js    → Catch-all: /api/foo/bar/baz
```

Route parameters are automatically extracted: `params.id`, `params.rest`, etc.

## 🏗️ Architecture

```
core/
  ├── state.js          → Proxy-based reactive state management
  ├── patterns.js       → Cultural SVG generators (Kente, Shuka, Ndebele, Maasai)
  ├── html.js           → XSS-safe tagged template literals
  ├── router.js         → File-based routing with dynamic routes
  ├── db.js             → SQLite ORM with migrations and transactions
  ├── auth.js           → Argon2id password hashing and sessions
  ├── a2ui.js           → Generative AI interface protocol (v5)
  ├── compliance.js     → Tanzanian fintech regulations (v5)
  ├── bun-runtime.js    → High-performance server engine (v5)
  ├── hydration.js      → Component system and lifecycle
  └── server/
      ├── auth-endpoints.js    → Authentication API endpoints
      ├── router.js            → Request routing and handler delegation
      └── render.js            → Server-side rendering with HTML injection

components/
  ├── base.js           → Web Component base class
  ├── 33+ UI components → African-themed elements (buttons, cards, modals)
  └── pattern-showcase.js → Cultural pattern gallery

patterns/
  ├── 8 Regional Generators → Procedurally generated SVG patterns
  └── Cultural design system with African semiotics
```

## 📊 Test Coverage

All core systems have comprehensive test coverage:

- ✅ **HTML Templates** (`html.test.js`) - Nested rendering, escaping, arrays, XSS prevention
- ✅ **File-Based Routing** (`router.test.js`) - Dynamic routes, catch-all, parameter extraction
- ✅ **State Management** (`state.test.js`, `store.test.js`) - Reactivity, effects, signals, deep updates
- ✅ **HMR System** (`hmr.test.js`) - WebSocket server, client reconnection, file watching
- ✅ **Authentication** (`auth.test.js`) - Registration, login, session management, Argon2id hashing
- ✅ **Validation** (`validation.test.js`) - Zod schemas, email, phone, URL, AfriFieldBuilder
- ✅ **Advanced ORM** (`orm-advanced.test.js`) - QueryBuilder, transactions, migrations, WAL mode
- ✅ **WebSocket** (`websocket.test.js`) - Connections, rooms, presence, message queueing, heartbeats
- ✅ **Middleware** (`middleware.test.js`) - CORS, logging, rate limiting, auth, security headers
- ✅ **Security** (`security.test.js`) - CSRF, injection prevention, token validation
- ✅ **Plugin System** (`plugins.test.js`) - Hook execution, timeouts, isolation, safe/strict modes
- ✅ **Cultural Patterns** (`patterns.test.js`) - SVG output, Kente, Ndebele, Kuba, Masai, Zulu
- ✅ **Accessibility** (`a11y.test.js`) - ARIA roles, keyboard navigation, focus management
- ✅ **Framework Core** (`framework.test.js`) - SDK init, config, component lifecycle

**Total: 694 passing tests** with zero regressions

## 📜 Licensing

MIT — the same terms as React, Svelte and Astro. Build proprietary products on
it, ship closed-source, no licence fee and no copyleft obligation. See
[LICENSE](LICENSE).

## 🤝 Contribution

We welcome contributions! Please see `CONTRIBUTING.md` for details.

---

_Built with ❤️ by the AfriCode Team_
