# AfriCode architecture

This document describes the current v5 package at a high level. It is not a
promise that every optional module is wired into every generated application.

## Request and rendering path

```text
CLI / Bun
   |
   v
core/bun-runtime.js
   |-- core/middleware.js
   |-- core/router.js ---- pages/ and API route handlers
   |-- static-file serving
   `-- optional runtime facilities

Browser
   |-- components/ Web Components
   |-- core/state.js reactive state utilities
   `-- core/a2ui.js structured A2UI renderer/protocol
```

The Bun runtime initializes a file-system router for the configured pages
directory, applies middleware, and dispatches matching requests. The exact
route syntax and supported configuration should be checked in
[`core/router.js`](core/router.js) and the project configuration.

## Main areas

- `bin/` and `core/cli/`: CLI entry points and commands for creating and
  operating projects.
- `core/`: server runtime, routing, state, validation, rendering, middleware,
  database helpers, and protocol implementations.
- `components/`: Web Component implementations and their registry.
- `styles/`: shared design tokens and styles.
- `templates/`: starter project files used by the CLI.
- `tests/`: unit, integration, and end-to-end tests.

## Persistence

The built-in database helper is based on Bun SQLite and initializes a local
schema. It is not a general-purpose ORM or a multi-database abstraction. See
[`docs/DATABASE.md`](docs/DATABASE.md).

## A2UI

`core/a2ui.js` supports a structured set of component types. Its renderer
rejects raw HTML payloads; do not treat it as an arbitrary HTML execution
surface. See the [A2UI guide](docs/a2ui-widgets/overview.md).

## Fintech modules

Compliance-related classes in the package are not evidence of live service
integration. TIPS submission, NIDA lookup, FIU screening, and report filing
are not implemented. See
[`docs/compliance/african-compliance.md`](docs/compliance/african-compliance.md).
