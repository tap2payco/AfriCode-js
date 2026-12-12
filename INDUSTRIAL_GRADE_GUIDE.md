# AfriCode Industrial-Grade Execution Guide

> **Historical execution log.** The dated phases and checked tasks below record
> a previous implementation effort; they are not a current roadmap or a
> certification that the framework is production-ready. Use the root
> [README](README.md), [CHANGELOG](CHANGELOG.md), and current source/tests for
> present behavior.

Last updated: July 7, 2026
Framework target: `@africode/core` v5.x
Operating mode: finish one verified task before starting the next

## 1. Mission

AfriCode is moving from a UI scaffolding framework into a Bun-native full-stack framework for secure websites, dashboards, and fintech-grade applications.

The niche focus is:

- Bun-native runtime and tooling
- Web Components instead of virtual-DOM app shells
- file-based frontend and API routing
- secure-by-default middleware, sessions, validation, and compliance flows
- fintech starter templates that prove real backend behavior, not static mockups
- a marketing site that presents the framework with professional clarity

This guide is the shared operating document for that work. Any implementation pass should update this document when a phase, task, gate, or decision changes.

## 2. Execution Rules

We will work in small, safe loops:

1. Pick one task from the active phase.
2. Inspect the current implementation before editing.
3. Make the smallest complete change that advances the industrial-grade goal.
4. Add or update focused tests for that task.
5. Run the task's verification gate.
6. Record the result here before moving to the next task.

No phase is complete until its verification gate passes. No starter template should claim a capability until the core runtime actually supports it.

## 3. Current Decisions

These defaults are chosen to keep the framework aligned with its current architecture:

- Component prefix: use `af-*` for new smart components. Do not switch the ecosystem to `afri-*`.
- Runtime posture: Bun-native first. Avoid new dependencies unless they remove real complexity and are worth the maintenance cost.
- First implementation wave: core runtime/config/API middleware plus the fintech starter as proof.
- Marketing site: refine after the framework proof path is stable, so public claims match working behavior.
- Safety: preserve user or existing work in the dirty worktree. Do not revert unrelated changes.

## 4. Industrial Readiness Phases

### Phase 0: Control Document and Baseline

Goal: establish the guide and a verified baseline.

Tasks:

- [x] Create this execution guide.
- [x] Capture current test/build baseline.
- [x] Identify the next single task and its verification gate.

Gate:

- Guide exists at repo root.
- Baseline commands are recorded with pass/fail state.
- Next task is unambiguous.

### Phase 1: Full-Stack Runtime Core

Goal: make the framework runtime a real full-stack engine for `src/pages` projects and root `pages` projects.

Tasks:

- [x] Load project config from `africode.config.js` when available.
- [x] Normalize runtime directory handling for `src/pages`, `pages`, static assets, styles, and components.
- [x] Support API routes through the canonical file router.
- [x] Provide a middleware/interceptor pipeline from config before API/page execution.
- [x] Standardize route context: `req`, `url`, `pathname`, `params`, `sessionId`, `state`, `actions`, `sessionStore`, `route`, and config.
- [x] Return JSON safely from object route outputs or provide a documented helper.
- [x] Keep static `.html` pages and JS page handlers working.

Gate:

- Unit tests prove `.html` pages, JS pages, dynamic params, and API routes.
- Tests prove config middleware can allow, mutate context, and block with a `Response`.
- `bun run build` passes.

### Phase 2: CLI and Starter Onboarding

Goal: make `create-africode` produce projects that run cleanly and communicate the right mental model.

Tasks:

- [x] Keep interactive starter selection and short aliases working.
- [x] Generate starter-specific `.env.example` files.
- [x] Ensure generated projects depend on `@africode/core` with the current package version.
- [x] Ensure `dev`, `build`, and `migrate` scripts use the generated local CLI wrapper.
- [x] Align CLI success text with actual scaffolded folders.

Gate:

- Starter structure tests pass for all supported starters.
- Fresh scaffold test proves at least one starter can be created and inspected.
- No starter includes unsupported claims.

### Phase 3: Fintech Starter Proof

Goal: make `starter-fintech` demonstrate secure full-stack behavior out of the box.

Tasks:

- [x] Add `src/pages/api/auth.js` with simulated login/session-safe response behavior.
- [x] Add `src/pages/api/wallet.js` with mock balance and transaction data.
- [x] Add `src/pages/api/transfer.js` with validation, limit checks, and simulated AML/compliance decisioning.
- [x] Add `src/pages/api/webhooks/payment.js` with signature/check placeholder behavior.
- [x] Replace placeholder homepage with a dashboard wired to these APIs.
- [x] Add starter theme tokens for light and dark mode.

Gate:

- Runtime tests prove the starter API files can be resolved and executed.
- Template tests verify required fintech files exist.
- Manual or automated smoke check confirms dashboard fetch targets match scaffolded API routes.

### Phase 4: Smart Components

Goal: provide reusable Web Components that make the full-stack starters feel complete without hiding security boundaries.

Tasks:

- [x] Add `af-auth-form`.
- [x] Add `af-kyc-upload`.
- [x] Add `af-wallet-balance`.
- [x] Add `af-transaction-ledger`.
- [x] Register them in `components/index.js`.
- [x] Update `COMPONENT_SCHEMA.json` generation to include them.
- [x] Use CSS variables and Shadow DOM-safe styling.

Gate:

- Component unit tests or DOM tests cover rendering, attributes, events, and safe failure states.
- Component registry tests pass.
- A2UI/schema tests recognize the new tags.

### Phase 5: Dashboard and Website Starters

Goal: make non-fintech starters show credible production patterns.

Tasks:

- [x] Expand `starter-dashboard` with analytics API route and dashboard shell.
- [x] Ensure `starter-website` has polished pages, theme tokens, and content structure.
- [x] Keep `starter-3d`, `starter-tailwind`, and `starter-react` compatible with current runtime expectations.

Gate:

- Starter tests cover each required file and script.
- Build/dev checks pass for representative starters.

### Phase 6: Marketing Site Refinement

Goal: make the public marketing site look and read like a serious framework, not a rough prototype.

Tasks:

- [x] Align messaging with verified framework features.
- [x] Refine visual system: calmer palette, stronger spacing, consistent page hierarchy.
- [x] Keep pages distinct: landing, showcase, docs, blog, templates, components.
- [ ] Add clear fintech positioning without overstating real compliance integrations.
- [ ] Verify responsive layout and navigation.

Gate:

- Static preview runs locally.
- Pages are visually reviewed at desktop and mobile widths.
- Marketing copy matches current framework capability.

## 5. Verification Commands

Use these gates as the default verification loop. Narrow tests may run during a task, but phase completion needs broader proof.

```bash
bun test tests/unit/router.test.js tests/unit/html.test.js tests/unit/runtime-foundation.test.js
bun test tests/unit/starters.test.js
bun test tests/integration/fresh-install.test.js
bun run build
```

For marketing-site work:

```bash
cd marketing-site
bun run dev
```

## 6. Active Tracker

Current phase: Phase 6
Current task: run live marketing preview and desktop/mobile visual review
Current gate: local marketing preview runs; desktop/mobile visual review passes; copy and navigation match current capabilities

Progress log:

- 2026-07-07: Created industrial-grade execution guide and set the safe step-by-step operating loop.
- 2026-07-07: Captured baseline. `router/html/runtime-foundation` passed 63 tests; `starters` passed 75 tests; `fresh-install` passed 22 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 1 task 1. Runtime now loads `africode.config.js`, honors configured `directories.pages` such as `src/pages`, passes config into route context, avoids premature missing-directory scans, and preserves existing `.html`, JS, dynamic, and API routes. Verification: `router/html/runtime-foundation` passed 64 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 1 task 2. Runtime now registers config-provided `middleware`, `middlewares`, or `interceptors` once after config load. These functions use the same contract as core middleware: allow, mutate context through `{ context }`, or block with a `Response`. Verification: `router/html/runtime-foundation` passed 66 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 1 task 3. Runtime API routes under configured `src/pages/api` now have tests for GET/POST dispatch, dynamic params, and unsupported methods. Unsupported API methods return `405 Method Not Allowed` with an `Allow` header instead of a generic route error. Verification: `router/html/runtime-foundation` passed 67 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 1. Runtime context now includes the documented fields for pages and APIs, route params are mirrored on `route.params`, object route outputs serialize as JSON, and static `.html` plus JS handlers remain supported. Verification: `router/html/runtime-foundation` passed 68 tests; `starters` passed 75 tests; `fresh-install` passed 22 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 2 task 1. `create-africode` fallback entry now imports from `@africode/core`, and CLI success output describes the files that templates actually scaffold instead of claiming missing `src/components`. Verification: `starters` passed 77 tests; `fresh-install` passed 22 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 2. Fintech, dashboard, and website starters now include starter-specific `.env.example` guidance for sandbox payments/identity/compliance, analytics/admin setup, and public content/form configuration. Verification: `starters` passed 86 tests; `fresh-install` passed 22 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 3 API proof slice. `starter-fintech` now ships auth, wallet, transfer, and payment webhook API routes. The runtime context now also exposes request-shaped helpers (`method`, `headers`, `json`, `text`, `formData`, `arrayBuffer`) so canonical `POST(request)`-style handlers work while preserving AfriCode route context. Verification: `runtime-foundation` passed 10 tests; `starters` passed 92 tests; `router/html/runtime-foundation` passed 69 tests; `fresh-install` passed 22 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 3. `starter-fintech` now has a real API-wired wallet dashboard in both static and JS entry forms, safe DOM-based ledger rendering, transfer/auth/webhook interactions, and light/dark CSS tokens. Verification: `starters` passed 94 tests; `runtime-foundation` passed 10 tests; `router/html/runtime-foundation` passed 69 tests; `fresh-install` passed 22 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 4. Added `af-auth-form`, `af-kyc-upload`, `af-wallet-balance`, and `af-transaction-ledger` as endpoint-driven smart Web Components with Shadow DOM styling, CSS variable theming, validation, safe text rendering, registry exports, A2UI validation, and generated schema entries. The schema manager now recognizes the shared `registerComponent(...)` helper. Verification: `smart-components/ui-kit/a2ui` passed 21 tests; `COMPONENT_SCHEMA.json` includes all four smart tags; `bun run build` passed.
- 2026-07-07: Completed Phase 5 dashboard slice. `starter-dashboard` now ships `/api/analytics`, an API-wired operations dashboard, safe DOM rendering, activity feed, chart bars, and light/dark theme tokens. Verification: `starters` passed 97 tests; `runtime-foundation` passed 11 tests; `router/html/runtime-foundation` passed 70 tests; `fresh-install` passed 22 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 5. `starter-website` now has a polished multi-section site structure in both static and JS entries, contact/newsletter CTA placeholders, safe DOM behavior, and light/dark theme tokens. Compatibility remained green for `starter-3d`, `starter-tailwind`, and `starter-react` through the shared starter suite. Verification: `starters` passed 99 tests; `router/html/runtime-foundation` passed 70 tests; `fresh-install` passed 22 tests; `bun run build` passed.
- 2026-07-07: Completed Phase 6 messaging and visual-system slice. Marketing homepage now uses verified claims around Bun runtime, file routing, API routes, smart components, starters, and A2UI schema. Components, templates, showcase, and docs pages were cleaned of stale package names, inflated counts, corrupted multilingual text, and unverified payment/NIDA/WebSocket/ORM claims. Shared CSS moved to a calmer blue/teal/gold system with a structured architecture hero. Verification: stale-claim sweep passed; `marketing-site` build command passed. Live preview/browser screenshot review was attempted but blocked by local server/browser attachment issues in this managed shell.
- 2026-07-22: Reorganized marketing navigation as a true multi-page site. All six marketing pages now share the same page-based navbar (`Home`, `Showcase`, `Docs`, `Components`, `Blog`, `Templates`), no navbar links point to homepage sections, each page has exactly one active page link, and the old language button cluster was replaced with a single language dropdown. Marketing JavaScript now listens to `.language-select` changes and no longer runs section scroll-spy navigation. Verification: `marketing-site.test.js` passed 4 tests covering one dropdown per page, page-only nav links, exactly one active page link, and dropdown-based language script; `marketing-site` build command passed; framework `bun run build` passed.

Next task queue:

1. Run local marketing preview and review desktop/mobile layout.
2. Finish Phase 6 by checking responsive navigation, page hierarchy, and visual polish in-browser.

## 7. Definition of Done

A task is done only when:

- the code or document change exists in the current worktree,
- the relevant tests or checks have been run,
- failures are either fixed or recorded clearly,
- this guide is updated if the roadmap state changed,
- the next task is known.

The framework is "industrial grade" only when the runtime, CLI, starters, components, documentation, and marketing site all tell the same truth and pass their verification gates.
