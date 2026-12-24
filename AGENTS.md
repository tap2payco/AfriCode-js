# 🤖 AGENTS.md — AfriCode v5 Robot-First Specification

**Purpose**: This document defines the canonical technology stack, coding conventions, and framework grammar for all AI agents building on AfriCode. It ensures generated code is "native" and secure.

> ## ⚠️ Read this before generating fintech code
>
> The web framework is implemented and usable. **The fintech compliance modules
> are scaffolding.** `LipaNambaJourney` and `AMLComplianceEngine` model the shape
> of a Bank of Tanzania payment lifecycle but do not contact NIDA, TIPS or the
> FIU, and do not persist payment state. Their integration methods throw unless
> constructed with `{ mockCompliance: true }` / `{ mockReporting: true }`.
>
> So, when generating code:
>
> - **Do not** present a `LipaNambaJourney` flow as a working payment. It returns
>   `MOCK_TIPS_`-prefixed transaction ids and screens nobody.
> - **Do not** claim AML/FIU reporting happens. Nothing is filed.
> - **Do** use `NIDACIGMiddleware` for signing — that part is real Ed25519 — but
>   say it has not been verified against a live CIG endpoint.
> - **Do** tell the user which parts are stubs when you scaffold a payment flow.
>
> See the Module status table in README.md for the full breakdown.

**Last Updated**: October 6, 2026  
**Framework Version**: 7.0.0  
**Deployment Direction**: Bun Runtime (v1.3.12+) on infrastructure that
supports each application's runtime and data requirements. AfriCode does not
provide hosting integrations or certify specific deployment platforms.

---

## 🏗️ Canonical Technology Stack

### Runtime & Build

- **Runtime**: Bun v1.3.12+ (native, all-in-one: runtime + bundler + test runner)
- **Language**: ES2024 JavaScript (native, no transpilation needed for modern syntax)
- **Module Format**: ESM (native Bun import/export)
- **Build System**: Bun.build() with custom plugins for SVG optimization
- **Development Server**: Bun.serve() with FileSystemRouter for automatic routing

### UI & Components

- **Component Model**: Web Components (Custom Elements + Shadow DOM + Slots)
- **State Management**: Proxy-based reactivity (core/state.js) — zero virtual DOM
- **Styling**: CSS Variables + Logical Properties (CSS Containment Level 3)
- **Pattern Generation**: Procedural SVG (no asset uploads needed)
- **Message Protocol**: A2UI structured messages (core/a2ui.js) for declarative interfaces

### Data & Persistence

- **Database**: SQLite by default, PostgreSQL when `DATABASE_URL` is set. Use
  `database()` from `core/sql.js`, which is async and works on both.
  `core/db.js` is SQLite only
- **Migration System**: Bun-native SQL scripts in migrations/ folder
- **Query Pattern**: Direct SQL with type-safe parameter binding
- **Cache Layer**: In-memory Proxy objects with automatic expiry

### Security & Compliance

- **Authentication**: Built in (`core/server/auth.js`). Protect a route with
  `await requireUser(context)` or `await requirePermission(context, 'area:action')`.
  Never write your own password, session or token code. See docs/AUTHENTICATION.md
- **Hashing**: Argon2id (built into Bun)
- **Fintech Compliance**: NIDA CIG signing implemented; TIPS submission and FIU
  filing are **not implemented** (scaffold — see the warning above)
- **Cryptography**: Ed25519 for message signing, via `node:crypto` sign/verify
- **CORS**: Configure HTTP origin policy in the server/application. Web
  Components and Shadow DOM do not provide origin isolation.

---

## 📐 Canonical Directory Structure

```
AfriCode/
├── bin/                          # CLI entry points
│   ├── africode.js              # Main CLI
│   └── create-africode.js       # Project scaffolder
├── core/                         # Framework internals (do not modify)
│   ├── sdk.js                   # Main export
│   ├── state.js                 # Reactive state engine
│   ├── store.js                 # Global store singleton
│   ├── a2ui.js                  # AI message protocol
│   ├── compliance.js            # Fintech middleware
│   ├── bun-runtime.js           # Bun server initialization
│   ├── router.js                # FileSystemRouter
│   ├── html.js                  # HTML template utilities
│   ├── patterns.js              # SVG procedural generation
│   ├── validation.js            # Input validation schemas
│   ├── sql.js                   # Database API for SQLite and PostgreSQL
│   ├── server/                  # Server utilities
│   │   ├── auth.js              # Accounts, sessions, roles, permissions
│   │   ├── db.js                # Database layer
│   │   ├── render.js            # SSR template rendering
│   │   └── router.js            # Route handler utilities
│   └── cli/                      # CLI implementation
│       └── commands/            # Command handlers
├── components/                   # Web Components (pre-approved)
│   ├── index.js                 # Component registry & exports
│   ├── base.js                  # BaseElement class
│   ├── button.js                # Button component
│   ├── card.js                  # Card component
│   ├── cultural-card.js         # Cultural card variant
│   ├── kanga-card.js            # Kanga pattern card
│   ├── form.js                  # Form wrapper
│   ├── input.js                 # Input control
│   ├── select.js                # Select dropdown
│   ├── modal.js                 # Modal dialog
│   ├── navbar.js                # Navigation bar
│   ├── kyc-upload.js            # KYC document capture
│   ├── wallet-balance.js        # Wallet balance display
│   ├── transaction-ledger.js    # Transaction list
│   └── [83 registered components - see COMPONENT_SCHEMA.json for the full list]
├── samples/                      # Hand-curated LLM examples
│   ├── README.md                # Usage guide for agents
│   ├── basic-app/               # Minimal app
│   └── fintech-kiosk/           # Payment flow (scaffold — see warning above)
│       ├── core/payment-engine.js
│       └── middleware/compliance-check.js
├── migrations/                   # SQL schema versioning
│   └── 001_initial_schema.sql   # Base schema with compliance fields
├── styles/                       # Design tokens
│   ├── africanity.css           # Main theme
│   └── typography.css           # Type scale
├── tests/                        # Test pyramid (70/20/10)
│   ├── unit/                    # 70% unit tests
│   │   ├── state.test.js
│   │   ├── patterns.test.js
│   │   ├── validation.test.js
│   │   └── [compliance tests]
│   ├── integration/             # 20% integration tests
│   │   ├── a2ui.test.js
│   │   ├── nida-flow.test.js    # Ed25519 signing + MITM rejection
│   │   ├── lipa-namba.test.js   # payment orchestration (stubs)
│   │   ├── hmr-workflow.test.js
│   │   └── fresh-install.test.js
│   └── e2e/                     # 10% critical journeys
│       └── lipa-namba.test.js   # full journey against stubs
├── package.json                  # Main entry point metadata
├── bunfig.toml                   # Bun configuration
├── tsconfig.json                 # TypeScript settings (optional)
├── AGENTS.md                     # 🆕 This file — AI training spec
├── COMPONENT_SCHEMA.json         # 🆕 Auto-generated component manifest
└── README.md                      # User documentation
```

---

## 🎯 Coding Conventions (AI Must Follow)

### File Naming & Structure

- **Component files**: `kebab-case.js` (e.g., `payment-form.js`)
- **Utility/service files**: `kebab-case.js` (e.g., `merchant-service.js`)
- **Test files**: `*.test.js` (e.g., `nida-flow.test.js`)
- **One component per file** (no monoliths)
- **Named exports for utilities**, default export for components

### JavaScript Patterns

#### ✅ CORRECT

This shows how to author a _new_ component in your own project. `af-payment-form`
is not part of the package — do not emit it unless you have written it. Only tags
listed in `COMPONENT_SCHEMA.json` ship with `@africode/core`.

```javascript
// components/payment-form.js (a component you write, not one we provide)
export class PaymentForm extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupEventListeners();
  }

  render() {
    this.shadowRoot.innerHTML = `...`;
  }

  setupEventListeners() {
    this.addEventListener('submit', (e) => this.handleSubmit(e));
  }

  async handleSubmit(e) {
    e.preventDefault();
    const result = await this.validate();
    if (result.ok) this.dispatchEvent(new CustomEvent('success', { detail: result }));
  }
}

customElements.define('af-payment-form', PaymentForm);
```

#### ❌ AVOID

```javascript
// DON'T use React JSX
const PaymentForm = () => <form>...</form>;

// DON'T use Vue/Svelte syntax
<script setup>const form = ref(null);</script>;

// DON'T use external state libraries (Redux, Zustand)
import { store } from '@stores/payment';

// DON'T use DOM selectors without scoping
document.querySelector('.form'); // ❌ Global scope

// DO scope to Shadow DOM
this.shadowRoot.querySelector('.form'); // ✅ Encapsulated
```

### State Management Pattern

```javascript
// core/state.js provides createReactiveState (CORRECT)
import { createReactiveState } from '@africode/core/core/state.js';

export const appState = createReactiveState({
  user: null,
  payment: { amount: 0, status: 'idle' },
  nida: { verified: false, nin: null },
});

// Subscribe to changes
appState.subscribe('payment.status', (newStatus) => {
  console.log('Payment status changed:', newStatus);
});
```

### API Route Pattern

```javascript
// pages/api/login.js
import { Validation, schemas } from '@africode/core';

export async function POST(request) {
  const body = await request.json();

  const validation = Validation.validate(schemas.login, body);
  if (!validation.success) {
    return Response.json({ errors: validation.errors }, { status: 400 });
  }

  // Apply application-specific authentication and authorization here.
  return Response.json({ ok: true });
}
```

### Component Composition

```javascript
// pages/account.html
<af-card theme="tanzania" variant="outlined">
  <h2>Account overview</h2>
  <p>Use registered components documented in COMPONENT_SCHEMA.json.</p>
  <af-button variant="primary" theme="tanzania">Continue</af-button>
</af-card>

<script type="module">
  import { init } from '@africode/core/browser';
  init();
</script>
```

---

## 🔐 Fintech Compliance Grammar

> The examples below show the **real** API surface. Note which parts run and
> which throw. The previous version of this section showed helper functions
> (`signRequest`, `callTIPS`, `queryFIUList`, `queueAMLReport`,
> `getDailyTransactionTotal`) that do not exist anywhere in the package.

### NIDA Verification — implemented

`NIDACIGMiddleware` signs with Ed25519 and verifies NIDA's response signature.
It throws rather than sending an unsigned request, and throws on a signature it
cannot verify. Not yet exercised against a live CIG endpoint.

```javascript
// core/nida-cig-middleware.js
import { NIDACIGMiddleware } from '@africode/core/core/nida-cig-middleware.js';

const nida = new NIDACIGMiddleware({
  clientId: process.env.NIDA_CLIENT_ID,
  privateKeyPem: process.env.NIDA_PRIVATE_KEY, // Ed25519, PKCS#8 PEM
  publicKeyPem: process.env.NIDA_PUBLIC_KEY, // Ed25519, SPKI PEM
  nidaPublicKeyPem: process.env.NIDA_SERVER_KEY, // verifies the response
  vpnConfig: { enabled: true },
});

// Throws 'Response signature verification failed — possible MITM attack'
// if NIDA's signature does not verify.
const result = await nida.verifyNIN(nin, pin);
```

### TIPS Payment — NOT implemented

`LipaNambaJourney` sequences the steps, validates with Zod and applies BoT
limits. It does not reach NIDA, TIPS or the FIU, and state lives in an
in-memory `Map`.

```javascript
// core/lipa-namba-journey.js
import { LipaNambaJourney } from '@africode/core';

// Production default: each unimplemented integration throws with its reason.
const journey = new LipaNambaJourney();

// Development only. Reports success without performing any check.
const dev = new LipaNambaJourney({ mockCompliance: true });

const payment = await dev.executeFullJourney(
  { merchantId, customerPhone, amount, description },
  { nin, pin },
  { code: otp }
);
// => { ok: true, transactionId: 'MOCK_TIPS_...', steps: [...] }
//    The MOCK_ prefix is deliberate: no funds moved.
```

**When a user asks for a payment flow**, scaffold the UI and API route, use
this class for the orchestration, and tell them plainly that TIPS submission,
NIDA lookup, FIU screening and AML logging still need implementing before it
can take real money.

### AML Screening — scoring implemented, filing is not

Risk scoring and rule evaluation run locally and are usable. Filing with the
FIU throws, because there is no FIU client and no job queue.

```javascript
// core/compliance.js
import { AMLComplianceEngine } from '@africode/core';

const aml = new AMLComplianceEngine({ reportingWindow: 24 });

// Scoring works. If the transaction is flagged suspicious, _scheduleReporting
// throws: the 24-hour reporting obligation must be met by other means.
const assessment = await aml.evaluateTransaction(transaction, customer);
// => { riskScore, flags, suspicious, evaluatedAt }
```

---

## 📦 Component Manifest (COMPONENT_SCHEMA.json)

**Purpose**: Auto-generated manifest describing registered components and their documented usage. It can inform code generation, but does not itself enforce an A2UI allowlist or sanitize every rendering path.

**Package note**: `af-`, `af-ui-`, and `af-dashboard-` components are all part of the same unified `@africode/core` package, sharing theme, styles, registry, and versioning.

**Generated by**: `bun run scripts/generate-component-schema.js`

```json
{
  "version": "7.0.0",
  "components": [
    {
      "tagName": "af-button",
      "filePath": "components/button.js",
      "slots": ["default"],
      "className": "AfriButton",
      "attributes": {
        "variant": {
          "type": "string",
          "default": "primary",
          "required": false,
          "enum": ["ghost", "gradient", "primary", "secondary"]
        },
        "size": {
          "type": "string",
          "default": "md",
          "required": false,
          "enum": ["lg", "md", "sm"]
        },
        "theme": {
          "type": "string",
          "default": "tanzania",
          "required": false,
          "enum": ["tanzania", "maasai", "ndebele", "ocean"]
        },
        "disabled": { "type": "boolean", "default": false, "required": false },
        "loading": { "type": "boolean", "default": false, "required": false }
      },
      "events": [],
      "cssCustomProperties": ["--af-button-bg", "--af-button-text", "--af-button-border"],
      "example": "<af-button variant=\"primary\" size=\"md\" theme=\"tanzania\">Content</af-button>",
      "securityNotes": "Renders via the html tagged template, which escapes interpolated values."
    },
    {
      "tagName": "af-kyc-upload",
      "className": "AfriKycUpload",
      "filePath": "components/kyc-upload.js",
      "slots": [],
      "attributes": {
        "endpoint": { "type": "string" },
        "max-size-mb": { "type": "string" }
      },
      "events": [],
      "cssCustomProperties": [],
      "example": "<af-kyc-upload></af-kyc-upload>",
      "securityNotes": "Writes to shadowRoot.innerHTML directly; validate any value passed in as an attribute."
    }
  ],
  "forbiddenPatterns": [
    "eval()",
    "innerHTML = userInput",
    "fetch without CORS headers",
    "localStorage for sensitive data"
  ]
}
```

---

## ⚡ Bun-Native Optimization Rules

### 🎯 Inversion of Control

```javascript
// ❌ OLD: Library pattern (user calls your code)
import { PaymentForm } from '@africode/core/components';
const form = new PaymentForm();

// ✅ NEW: Framework pattern (framework owns lifecycle)
// Just add file: pages/checkout.html
// Bun.serve + FileSystemRouter auto-discovers and serves it
```

### 🎯 Asset Optimization (Bun Plugins)

```javascript
// bunfig.toml - Bun configuration
[build];
plugins = ['./build-plugins/svg-optimizer.js'];

// build-plugins/svg-optimizer.js
export default {
  name: 'svg-optimizer',
  setup(build) {
    build.onLoad({ filter: /\.svg$/ }, async (args) => {
      const svg = await Bun.file(args.path).text();
      const minified = minifySVG(svg);
      return {
        contents: `export default "${minified}"`,
        loader: 'js',
      };
    });
  },
};
```

### 🎯 Startup Cost

Measured with `bun run bench:startup`: SDK cold import ~25 ms, launch to first
HTTP 200 ~66 ms (Bun 1.4.4, Linux x64, median of 5). Earlier revisions of this
document set a "5ms startup target" and the README reported it as achieved; it
had never been measured and was about an order of magnitude out. Do not quote
a startup figure you have not run the benchmark for.

The design rules that keep it low:

- No lazy imports in critical paths
- Bun.SQLite ready before route handling
- All validators pre-compiled at startup

---

## 🧪 Test Pyramid (70/20/10)

### Unit Tests (70%) — core/\*/

```bash
bun test tests/unit/*.test.js
# Focus: individual functions, validators, pattern generators
# Example: patterns.test.js — verify Kente weave algorithm
```

### Integration Tests (20%) — pages/api/\*/

```bash
bun test tests/integration/*.test.js
# Focus: A2UI rendering, HMR workflow, fresh install, NIDA signing
# Example: nida-flow.test.js — signs with real Ed25519 keys and asserts a
# forged response signature is rejected
```

### E2E Tests (10%) — critical user journeys

```bash
bun test tests/e2e/*.test.js
# Focus: the Lipa Namba journey (tests/e2e/lipa-namba.test.js)
# Note: this exercises orchestration against the development stubs, not TIPS.
# It also asserts that a default-configured journey REFUSES to report success.
```

---

## 🔥 Hot-Reload Middleware

```javascript
// Hot reload is managed by the development CLI and shares its HTTP server.
// Run the generated project's development command or `africode dev`.
// Inspect core/cli/commands/dev.js for the current transport and behavior.
```

---

## 📋 AI Agent Constraints

When building apps with this spec, AI agents MUST:

1. **Only use pre-approved components** from COMPONENT_SCHEMA.json. That file is
   generated from the source and lists every tag that exists, with its
   attributes, allowed values and defaults. If a tag is not in it, it does not
   exist — do not emit it.
2. **Never generate raw HTML** — use af-\* Web Components
3. **Prefer AfriCode-native patterns first**; use external libraries only when they provide a clear, justified enhancement and are already supported by the project
4. **Always validate inputs** with schemas in core/validation.js
5. **Always sign NIDA requests** with real Ed25519 keys. `NIDACIGMiddleware`
   enforces this: it throws rather than sending an unsigned request.
6. **Never claim compliance the framework does not perform.** AML screening,
   FIU filing and TIPS submission are not implemented. Do not write code or
   prose that implies a payment was screened, reported or settled. If the user
   needs those, say what is missing (see the Fintech Compliance Grammar).
7. **Never enable `mockCompliance` or `mockReporting` in code intended for
   production.** They exist so local development can proceed; they fabricate
   success. If you set either, say so in the same breath.
8. **Always use Bun-native APIs** (no Node.js polyfills), except `node:crypto`
   for Ed25519, which is what the NIDA layer uses.

---

## 🚀 Quick Verification

To verify an AI-generated app is "native" to AfriCode:

```bash
# Check component usage
grep -r "<af-" pages/ components/ | wc -l  # Should be > 0

# Check for forbidden patterns
grep -r "eval(" pages/ components/  # Should be empty
grep -r "innerHTML =" pages/ components/  # Should only be in Shadow DOM

# Run the package checks from the repository root
bun test
bun run build
```

---

## 📚 Resources

- **Framework repository**: https://github.com/tap2payco/AfriCode-js
- **Bun Docs**: https://bun.sh/docs
- **Web Components**: https://developer.mozilla.org/en-US/docs/Web/Web_Components
- **NIDA CIG v2.1**: https://nida.go.tz/cig/docs
- **TIPS Standards**: https://tips.go.tz/standards
- **AML/FIU**: https://fiu.go.tz/reporting

---

**Last Reviewed**: October 26, 2026  
**Next Review**: January 26, 2027 (quarterly)  
**Contact**: info@creotix.co.tz
