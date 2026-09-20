# Changelog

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

All notable changes to the **AfriCode Framework** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
