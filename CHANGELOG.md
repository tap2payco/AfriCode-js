# Changelog

All notable changes to the **AfriCode Framework** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [5.0.13] - 2026-10-06

### Fixed
- **`core/patterns.js` failed to parse**: `generateSwazi` and `generateXhosa` were each declared twice. ESLint aborted on the file, so the whole module went unlinted. Removed the stale first copy of each; the surviving definitions are the ones that already won at runtime and that `cultural-card.js` expects.
- **NIDA VPN tunnelling and client certificate were silently dead**: `createSignedRequest` was defined twice in `core/nida-cig-middleware.js`, and the second (which wins) dropped the VPN tunnel initialisation, the `tunnelId`, the `X-Client-Certificate` header and `X-VPN-Tunnel`. Removed the subset copy so signed requests carry them again.
- **Dead payment orchestrator**: `executeFullJourney` was defined twice in `core/lipa-namba-journey.js`. The unreachable first copy called `processTIPSTransaction`, which does not exist on the class. Removed it; the tested implementation is unchanged.
- **AML risk scoring crashed on mobile money**: `_calculateAfricanRiskScore` referenced a bare `amount`, throwing `ReferenceError` for every `paymentMethod === 'mobile_money'` transaction. Now reads `transaction.amount`.
- **`MiddlewareManager.run()` threw the wrong error**: re-entrant calls hit `new MiddlewareError(...)`, an identifier that is not defined or exported anywhere, producing a `ReferenceError` instead of the intended failure. Now throws `AfriCodeError` with code `MIDDLEWARE_ALREADY_RUNNING`, matching the rest of the file.
- **CSRF `cookieName` option was ignored**: documented in JSDoc but never applied — the reader hard-coded `csrf_token`, so any custom cookie name silently failed validation. `createCsrfCookie` and the middleware now honour it end to end (with the name escaped for the cookie regex).
- **Theme toggle rendered its own source code**: `components/theme-toggle.js` used escaped `\${...}` inside a template literal, so the button displayed the literal text `${isDark ? '🌙' : '☀️'}`. Un-escaped the interpolations and removed an inert `@click` attribute (a native listener was already attached).
- **`af-input` lost its event listeners on attribute change**: `attributeChangedCallback` was defined twice; the second copy won and only re-rendered, dropping `_attachInputListeners()`. Removed the duplicate.
- **`af-navbar` ignored `theme` and `sticky`**: both were observed and read but never applied. `theme` now drives the logo gradient and link accent (following the `card.js` theme map) and `sticky` controls positioning; it stays fixed by default, so `sticky="false"` is the new opt-out.
- **`generateKangaBorder` was not imported** in `components/kanga-card.js`, so applying a Kanga theme threw. Now called via the `patterns` default export.
- **`actions` was not imported** in `components/sidebar.js`, so the collapse button threw on click.
- `components/progress.js` had an always-true `label || true` condition; the header is now rendered directly (identical output).
- `marketing-site/scripts/main.js` declared a top-level `scrollTo`, shadowing `window.scrollTo`. Removed (it was unused); `copyCommand`/`copyCode` are now explicitly attached to `window`, since the HTML calls them from inline `onclick` handlers.
- Attached `{ cause }` to rethrows in `core/nida-cig-middleware.js` and `core/db-advanced.js` so the original error is no longer discarded.
- Removed pointless model instantiation in `Model.hasMany`/`Model.belongsTo` (`QueryBuilder` uses the static `tableName`).
- Removed an unused top-level `import { file } from "bun"` in `core/server/render.js` that contradicted the file's own "imports moved inside functions" browser-safety note.
- Added the missing `beforeEach` import to three test files that relied on it as an injected global.

### Changed
- `bun run lint` now passes: **0 errors** (was 268, which failed CI at the lint step). The 338 remaining `no-console` warnings are non-blocking.
- `no-unused-vars` now treats a leading `_` as "deliberately unused" (`argsIgnorePattern`, `caughtErrorsIgnorePattern`, `varsIgnorePattern`), so reserved parameters and interface signatures can be kept without disabling the rule.
- Applied ESLint's `curly` autofix across the codebase and removed dead imports, dead locals and unused catch bindings.
- Removed the redundant `validTemplates` list in `bin/create-africode.js`; the `existsSync(templateDir)` check is the real validation and cannot drift from the `templates/` directory.
- Dropped vestigial `try`/`catch` around two non-throwing stubs in `samples/fintech-kiosk/middleware/compliance-check.js` (the `catch` blocks were unreachable); the production shape is kept as comments.
- README version badge now reflects the published version instead of claiming 5.0.0.

### Known gaps (unchanged behaviour, now visible)
- `af-breadcrumb` accepts a `separator` attribute but does not render separators between slotted items; the value is now exposed as the `--af-breadcrumb-separator` custom property pending a markup decision.
- `core/request-analytics.js` accepts `logSuspicious`, `logAfricanTraffic`, `fraudDetection` and `suspiciousPatterns` but does not act on them, and `AFRICAN_COUNTRIES` is unused. Marked with `_` prefixes rather than removed, to keep the documented option names.

### Test Results
- 607 tests, 0 failures, ~4s full suite. `bun run build` succeeds.


## [5.0.12] - 2026-09-20

### Fixed
- Fix test suite hang caused by dangling `setInterval` timers in WebSocketServer heartbeat mechanism. Intervals are now tracked per-connection and cleared on disconnect/shutdown.
- Fix HMRServer not clearing pending debounce `setTimeout` timers in `stop()`.
- Remove tracked SQLite WAL files (`*.db`, `*.db-shm`, `*.db-wal`) from git and add to `.gitignore`.
- Fix Husky deprecation warning in pre-commit hook.

### Changed
- Refactor dev server (`core/cli/commands/dev.js`) to use `HMRServer` for file watching and broadcasting instead of hand-rolled duplicate logic. Now benefits from proper debounce (100ms), module type classification (page/component/style/core), and test file filtering.
- Remove dead code: `core/heartbeat.js` (unused module).

### Test Results
- 602 tests, 0 failures, ~20s full suite (was hanging indefinitely before fix)

## [5.0.11] - 2026-07-23

- Release the Windows API route loading fix for npm consumers.

## [5.0.10] - 2026-07-23

- Fix UTF-16/NUL corruption in the compliance module export tail.
- Fix API route module loading on Windows by converting discovered paths to file URLs.
- Keep API route loading consistent across the CLI dev server and runtime router.

## [5.0.9] - 2026-07-22

- Bump package version for the next npm release.

## [5.0.8] - 2026-06-28

### 🔧 Unified UI System
- All `af-`, `af-ui-`, and `af-dashboard-` components now ship together in the single `@africode/core` package for unified theming, registry, and versioning.

## [3.0.0] - 2026-04-22

### 🎉 Major Milestone: Production-Ready Release

This release marks the transition from the v2.5.0 beta phase to a fully production-ready, enterprise-grade architecture. AfriCode is now a comprehensive full-stack ecosystem.

### Added
- **Plugin Registry Ecosystem**: Introduced the `AfriPluginRegistry` with strict hook lifecycle management (`onConfigLoad`, `onRequest`, `onResponse`, `onError`).
- **Plugin Operational Hardening**: Implemented a 200ms `Promise.race` execution guarantee for all hooks to prevent main-thread blocking.
- **Strict/Safe Execution Modes**: Isolated error handling for test vs. production environments, allowing rogue plugins to be disabled at runtime.
- **CLI Scaffolding Utilities**: Added `africode create plugin <name>` to rapidly bootstrap new plugins with testing built-in.
- **GitHub Actions CI/CD**: Added a complete `.github/workflows/ci.yml` for automated linting, building, and testing with the Bun runtime.
- **Production-Grade Demo Applications**:
  - `examples/demo-api`: A robust backend service showcasing rate limiting, CSRF protection, and Zod schemas.
  - `examples/demo-dashboard`: A premium, responsive admin dashboard using Web Components and reactive state.
  - `examples/todo-app`: A lightweight Bun + SQLite todo starter demonstrating local persistence and API routing.
  - `examples/blog-cms`: A starter content-management example with SQLite-backed posts and a simple publish flow.
  - `examples/ecommerce`: A starter storefront example with product listings and a simple cart.
- **Testing Coverage**: 100% pass rate across core framework elements including HTML escaping, reactive states, state store, and pattern generation.

### Changed
- **Reactive State Improvements**: Fixed crucial bugs regarding proxy wrapping on subscribers and store property initialization.
- **Security Enhancements**: Filtered `process.env` explicitly to prevent sensitive environment variables (e.g., Database credentials, JWT tokens) from leaking into loaded plugins.
- **Pattern Generation Engine**: Restored and exposed missing African pattern functions (`generateKanga`, `generateKubaBorder`, etc.).

### Fixed
- Fixed an XSS vulnerability potential within the core `html` template string interpolator.
- Addressed state immutability flaws that previously allowed untracked DOM changes.
- Addressed build pipeline inconsistencies with `esbuild` vs `bun.build` to generate clean `africode.js` and `components.js` distributions.

### Removed
- Removed legacy global state mutators that circumvented the new proxy-based `createReactiveState`.

---

## [2.5.0] - 2026-03-15
### Added
- Initial Africanity components.
- Preliminary routing engine.
