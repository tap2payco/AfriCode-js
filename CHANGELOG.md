# Changelog

All notable changes to the **AfriCode Framework** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [7.1.0] - 2026-12-24

Passkeys, which a fake site cannot use, and two security fixes for the built-in
accounts. If you use the built-in accounts, upgrade.

### Upgrading from 7.0.0

- Accounts and logins carry over. The new tables and columns are added to an
  existing database the first time accounts are used.
- With several servers, upgrade all of them before anyone turns password login
  off: 7.0.0 does not know the setting and would accept the password.
- Passkeys need `APP_URL` to be the `https://` address of the site. Choose
  `auth.passkeys.rpId` before anyone makes one: it cannot be changed later.

### Added

- **Passkeys**: log in with a fingerprint, face or PIN, with no email or
  password. A fake site cannot use them. `passkeys` in the browser SDK has
  everything a login and settings page need, including autofill.
- **Passkey-only accounts**: a person can turn password login off for their
  account, with recovery codes as the way back in.
- `requireUser(context, { passkey: true })`, and the same option on
  `requirePermission()`, for actions that must not be open to phishing.
- `auth.passkeys` for sharing passkeys between subdomains.
- See `docs/AUTHENTICATION.md` for how to use them.

### Changed

- `clearMfa()` and `africode user reset-2fa` also remove passkeys and log out
  every device.
- `POST /api/auth/confirm` also takes a two-factor `code`, needed before changing
  passkeys when two-factor is on.
- A password reset removes the account's passkeys, unless password login is off.

### Security

- Two-factor setup and password changes that were under way when a session was
  ended no longer take effect. Someone with a stolen session and the password
  could use them to replace a two-factor secret or stay logged in.

### Fixed

- Plugins made with `africode create-plugin`, and the examples in the docs,
  imported from the old `africode` package instead of `@africode/core`.
- The website said to run `bunx create-africode`, which does not exist on npm.

## [7.0.0] - 2026-12-24

PostgreSQL support, and built-in accounts that stand up to password guessing,
stolen databases and forged addresses, with two-factor login, roles and
permissions. If you use the built-in accounts, upgrade: 6.1.0 has no limit of
its own on wrong passwords.

### Upgrading from 6.x

- **From 6.0.1 or earlier, copy your accounts first.** See the first upgrade
  note under 6.1.0.
- **Everyone has to log in again once.** Sessions are now stored as hashes in a
  new table. Accounts and passwords carry over.
- `core/server/auth.js`: `login()` and `register()` throw an `AuthError` instead
  of returning `{ error }`, and `login()` returns `{ mfaRequired, challenge }`
  for accounts with two-factor on. `createSession` is now the async
  `startSession`. `getCurrentUser` and `createAuthRequired` are gone from
  `core/server/auth-endpoints.js`; use `getSessionUser` and `requireUser`.
- The login cookie is now called `__Host-session_id`, or `session_id` in
  development. On a network without HTTPS, set `auth.insecureCookies: true`.
- `security.trustProxy: true` now reads the last `X-Forwarded-For` entry, not
  the first. Behind two proxies set it to `2`.
- Sign-up refuses easily guessed passwords, and the endpoints accept only
  `application/json`.

### Added

- **PostgreSQL**: set `DATABASE_URL`. `core/sql.js` has one async API for SQLite
  and PostgreSQL: a query builder with inserts, updates and deletes, tagged
  template queries, and transactions that keep other requests out.
  `africode migrate` works on both. See `docs/DATABASE.md`.
- **Two-factor login** with authenticator apps and recovery codes.
- **Password reset, email verification and password change**, using your own
  email provider through `auth.sendEmail`.
- **Roles and permissions**: `requirePermission(context, 'invoices:approve')`,
  roles in the config or the database, and `africode user` to manage accounts.
- **Audit log**: `audit()` and `readAudit()`.
- A list of logged-in devices, with a way to end each one.
- See `docs/AUTHENTICATION.md` for all of it, and for what it does not cover.

### Security

- Login had no limit of its own. Wrong passwords and codes are now limited per
  account and address, in the database, across restarts and servers.
- With `trustProxy` on, a visitor could choose their own address in
  `X-Forwarded-For` and so avoid rate limits.
- One IPv6 customer could avoid limits by changing address within their /64.
- Session ids were stored in plain text; a leaked database allowed logging in.
- Login took less time for unknown emails, which showed who had an account.
- A session cookie set by a subdomain was accepted.
- The demo `pages/api/auth.js` wrote passwords to the log.

### Fixed

- `QueryBuilder.where()` with an empty `IN` list or `NULL` writes SQL that every
  database accepts.

### Changed

- The starters' `.env.example` lists the settings AfriCode reads. It used to
  list `SESSION_SECRET` and `JWT_SECRET`, which did nothing.

## [6.1.0] - 2026-12-24

A database safety release. It fixes data loss, transactions that were not
atomic, and SQL injection through column names in the built-in database layer.
**Read the first upgrade note before installing it.**

### Upgrading from 6.0.1 or earlier

- **Copy your accounts before you upgrade.** If you use the built-in accounts
  or `core/db.js`, they are in `node_modules/@africode/core/afriCode.db`, and
  installing a new version deletes that file. Stop the app and copy it, with
  any `-wal` and `-shm` files beside it, to the path in `DB_FILE` (or
  `./africode.sqlite` if you set none).
- `africode migrate` now uses that same file. It used to always write
  `./africode.sqlite`; if `DB_FILE` or your config names another file, copy it
  there first.
- Foreign keys are enforced, so writes that leave a reference to a missing
  record now fail.
- The query builder refuses SQL expressions passed as names. Wrap trusted ones
  in `raw()`.

### Security

- Column names passed to `Model.create`, `Model.update`, `User.update` and
  `Session.update`, and names, operators, directions and limits passed to
  `QueryBuilder`, could inject SQL. They are now validated.
- `User.update` logged every value it saved, including password hashes.
- Sessions stayed valid until the end of the UTC day they expired on.
- New projects get a `.gitignore`. npm strips it from packages, so projects
  had none, and `.env` could be committed.

### Fixed

- The built-in accounts were stored inside the installed package, so a
  reinstall or a new container erased them, and `DB_FILE` was ignored. Accounts,
  the ORM and `africode migrate` now share one project database.
- `Transaction.commit()` kept the earlier writes when a later one failed.
- `MigrationRunner.runPending()` never ran anything. A migration that fails
  partway is now undone, and one that would orphan rows is rejected.
- Query builder: `IN` with an array, comparison with `null`, `offset()`
  without `limit()`, `count()` with an offset, and `Model.update` on a table
  without `updated_at`.

### Added

- `transaction(fn)` in `core/db.js`, and `raw()` in `core/db-advanced.js`.

### Removed

- Unused demo pages (`v2-test`, `components_v2`, `nav-drawer-demo`), five
  internal planning documents, and the superseded `website/` and
  `showcase-site/` folders. None shipped in the npm package.

## [6.0.1] - 2026-12-22

Makes the Bun requirement explicit and removes dead files from the package.
No runtime behaviour changes for applications on Bun.

### Added

- `engines.bun` (`>=1.3.12`) in `package.json` and every starter.
- The CLI exits with Bun install instructions when started under Node, and
  warns on a Bun older than the minimum.
- `africode version` (`--version`, `-v`) prints the AfriCode and Bun versions;
  the banner shows both and reads "The Bun-native web framework".

### Removed

- Dead files: the v5 demo and test scripts at the root, an empty `index.ts`,
  `src/index.ts`, `dist-test/`, `test-design-app/`, `test-ecosystem-app/`, and
  the unused `bin/cli.ts` and `bin/scaffold.ts`, which were shipping in the
  npm package.

## [6.0.0] - 2026-12-22

A security and production-readiness release. It closes a development-server
file leak and a shared-session bug, merges the three request pipelines into
one, adds `africode start` with health checks, graceful shutdown and JSON
logs, turns on HTTP security defaults, and ships a Dockerfile in every starter.

It is a major version because some applications behave differently after
upgrading. Read the upgrade notes first.

### Upgrading from 5.x

- **Cross-site POST/PUT/PATCH/DELETE now get 403.** If a frontend on another
  origin calls your API, list it:
  `security: { crossOriginProtection: { allowedOrigins: ['https://app.example'] } }`.
  Server-to-server calls and webhooks (no `Origin` / `Sec-Fetch-Site` header)
  are unaffected.
- **API routes are rate-limited in production** to 300 requests per minute per
  client. Raise it with `security: { rateLimit: { maxRequests: 1000 } }` or turn
  it off with `rateLimit: false`. Behind a load balancer, set
  `security: { trustProxy: true }`, or every client shares the balancer's limit.
- **Route handlers receive a context, not a raw `Request`, in `africode dev`**
  (production already did). It is request-shaped: `method`, `headers`,
  `json()`, `text()` and `formData()` work as before, but `request.url` is a
  `URL` object rather than a string. `new URL(request.url)` still works. The
  original `Request` is `request.req`.
- **The built-in `/api/auth/*` endpoints are opt-in.** If you used them under
  `africode dev`, add `auth: { endpoints: true }` to `africode.config.js`. They
  now also run under `africode start`.
- **`cors({ origin: '*', credentials: true })` throws.** List the allowed
  origins instead.
- **`SESSION_COOKIE_NAME` is `'afri_session'`** (was `'session_id'`, the login
  cookie's name, which the runtime never actually read back). Existing runtime
  state sessions start fresh once after upgrading; logins are unaffected.
- **The rate limiter ignores `X-Forwarded-For` unless `trustProxy: true`.** Call
  it as `limiter(request, server)` to limit by socket address.
- **`africode dev` listens on `127.0.0.1` only.** Set `HOST=0.0.0.0` to reach it
  from another device.
- Security headers, including a baseline CSP, are added to every response. A
  route that sets its own value for a header keeps it. Turn them off with
  `security: { headers: false }`.
- To use the starter Dockerfile in an existing project, copy `Dockerfile` and
  `.dockerignore` from a 6.0.0 starter and add `"start": "bun run
./bin/africode.js start"` to `package.json` scripts.

### Added

- Security on by default in `BunHTTPServer`: security headers and a baseline
  CSP on every response, HSTS over HTTPS, cross-origin protection for
  state-changing browser requests, and a 300/min per-client rate limit on
  `/api/*` in production. Each is configurable under `security` in
  `africode.config.js`; see DEPLOYMENT.md.
- Every starter ships a `Dockerfile` and `.dockerignore`: Bun Alpine image,
  non-root user, Bun as PID 1 for graceful shutdown, `HEALTHCHECK` on
  `/healthz`, and a `/app/data` volume for SQLite.
- `africode start`: runs a project in production on Bun, with `PORT`/`HOST`,
  JSON request logs, `X-Request-Id` on every response, `GET /healthz` and
  `GET /readyz`, a 10 MB default body limit, and a graceful drain on SIGTERM.
  Every starter now has a `start` script. See DEPLOYMENT.md.
- `createLogger({ format, level })` for structured JSON or readable logs.
- `BunHTTPServer#stop({ timeoutMs })` and `start({ handleSignals })`.

### Changed

- `africode dev`, `africode start`, `server.js` and `handleApiRequest` now share
  one request pipeline (`BunHTTPServer`). A route handler receives the same
  request-shaped context everywhere (`method`, `headers`, `url`, `json()`,
  `query`, `params`, `state`, `requestId`, `logger`, plus the raw `req`);
  before, dev passed a raw `Request` and production passed a context.
- API routes fall back to a `default` export for any method, and `HEAD` uses
  `GET`, in every mode.
- Page `loader()` exports now run in production too; their result reaches the
  page as `data`. Before, only the dev server ran loaders.
- When a page exists as both `index.js` and `index.html`, the JS page wins in
  every mode.
- The built-in `/api/auth/*` endpoints (register, login, logout, me, refresh)
  are now opt-in with `auth: { endpoints: true }` in `africode.config.js`, and
  a project route of the same path takes precedence. Before, `africode dev`
  served them to every project and production never did.
- Production imports each route once instead of on every request. In dev, an
  edited route now applies on the next request: the old `?t=` query string
  did not bust Bun's module cache.
- Production 500 responses carry only a request id; development shows the stack.

### Security

- `africode dev` no longer serves `.env` files, dotfiles, SQLite databases, keys,
  `migrations/`, API handler source or config files from the project root. It
  now binds to `127.0.0.1` by default; set `HOST=0.0.0.0` to expose it on a
  trusted network. The `/public` route in `BunHTTPServer` applies the same
  guard, and no longer matches paths like `/publicfoo`.
- `cors({ origin: '*' })` now sends a literal `*` instead of echoing the
  caller's origin, and `origin: '*'` with `credentials: true` throws at setup.
  Listed origins get `Vary: Origin`.
- The rate limiter no longer trusts `X-Forwarded-For` / `X-Real-IP` unless
  `trustProxy: true`. Pass the Bun server as `limiter(request, server)` to key
  on the socket address.

### Fixed

- `africode build` failed on every starter: it required
  `src/components/index.js`, which none ship, and could not bundle the browser
  SDK without `react` installed. The component entry is now optional and the
  optional React and NIDA VPN integrations are left external.
- Every visitor shared one runtime session: the cookie was written as
  `afri_session` but read as `session_id`, which is also the login cookie. The
  runtime now issues a random id per visitor under `afri_session`
  (`SESSION_COOKIE_NAME`), only honours ids it issued, and adds `Secure` over
  HTTPS.
- Concurrent requests returned 500 when any middleware was async: the pipeline
  allowed one run at a time per server.
- The in-memory session store now expires idle sessions (24 h) and caps the
  number held (10,000), evicting the least recently seen.
- `parseCookieHeader` kept only the text before a second `=` in a cookie value.
- The development CLI now handles HMR WebSocket upgrades through its Bun
  server and serves root/index HTML files for static starter layouts.
- Added focused coverage for the development server's static root behavior.

### Documentation

- Replaced outdated setup and API examples with current package behavior.
- Clarified that fintech modules are scaffolding and that selected A2UI content
  fields require trusted input.
- Updated marketing-site, sample, and release guidance.

## [5.0.15] - 2026-11-20

A documentation-correctness release. No runtime change: the diff over 5.0.14 is
two table cells, two pipeline orderings and a lockfile.

The reason it is a release rather than a commit is that npm serves the README of
whatever version is `latest`. 5.0.14's published README carried the claim below,
and a published tarball cannot be amended — so the only way to stop the registry
showing it is to supersede it.

### Fixed — a false compliance claim

- **The README claimed `core/lipa-namba-journey.js` was "BoT Compliant".** The
  Architecture > Core Modules table said `✅ BoT Compliant` while the canonical
  Module status table, forty lines below, said `❌ Scaffold — step sequencing,
validation and BoT limit arithmetic only. No NIDA`. The published package
  therefore contradicted itself about a regulatory claim concerning a national
  payment system, for code that submits nothing to it.
- **The same table claimed `core/nida-cig-middleware.js` was `✅ VPN + Crypto`**
  where Module status says `⚠️ Implemented, unverified — never run against a live
CIG endpoint`.
- Both cells now state what the canonical table states. The row dated to 7fa1143
  and predated the 5.0.14 honesty pass, so it was missed rather than
  reintroduced — and had been shipping for twelve releases.
- Module status is now marked canonical in the document, since duplicating
  status across two tables is what let them drift.

### Fixed — the dist/ guards never ran

- **`bun run build` now precedes `bun test`** in `.husky/pre-push` and
  `.github/workflows/ci.yml`. `tests/unit/input-form-association.test.js` and
  `tests/unit/hydration-dynamic.test.js` assert that a fix present in source
  also reaches the built bundle, and skip when the bundle is absent. `dist/` is
  gitignored, so with build last those assertions never executed on a fresh
  clone or CI runner — and the only time they fired was against a stale `dist/`,
  where they fail for source that is correct. Measured on those two files: 17
  `expect()` calls with no `dist/`, 20 after a build.
- Corrects the hook's stated rationale, which claimed "lint is quickest, build
  is slowest". Build is ~0.1s; the suite is ~5s.

### Fixed — lockfile

- `bun.lock` was left stale by 5e5721c, which added `react` and `react-dom` as
  optional `peerDependencies` without regenerating it. Any `bun install` dirtied
  the tree; `--frozen-lockfile` would have failed.

### Still true, and still not claimed

The fintech modules remain scaffolding. TIPS submission, FIU screening and AML
filing are not implemented; NIDA CIG signing is real Ed25519 but has never run
against a live endpoint. See Module status.

## [5.0.14] - 2026-11-19

Fixes a broken out-of-the-box experience, restores a quarter of the component
library, and replaces placeholder cryptography with real Ed25519.

### Security

- **NIDA request signing was not signing anything.** `_sign()` returned
  `SHA-512(message)` as hex with no private key involved, so it authenticated
  nothing — any party holding the message could produce the same value.
  `_verifySignature()` recomputed that hash and compared, and additionally
  returned `true` outright when the signature was the literal
  `'mock-signature'` or the key was `'mock-key'`. Both are now real Ed25519
  via `node:crypto`. Signing refuses a missing, unreadable or non-Ed25519 key
  rather than sending an unsigned request, and verification has no bypass.

### Fixed — TypeScript support

- **The shipped type definitions did not parse.** `core/sdk.d.ts` declared
  `ReactiveState` as an `interface` containing a mapped type
  (`[K in keyof T]`), which is only valid in a type alias, and declared
  `motion.fadeIn` as `animation config` — placeholder prose where a type
  belonged. Any TypeScript consumer importing `@africode/core` got a wall of
  syntax errors from inside `node_modules`.
- **`package.json` pointed `types` at a `.js` file** (`core/sdk.js`), so
  resolution worked only by TypeScript's adjacent-file fallback. `types` and
  the root `exports` condition now both name `core/sdk.d.ts`.
- **The definitions described a different API than the one that ships.**
  `Layout` was declared as a class with `render(): HTMLElement`; it is a
  function taking an options object and returning `RawHtml`. `html()` was
  declared as returning `string`; it returns `RawHtml`. `hydrate` was declared
  as an export but is not exported. `motion.fadeIn`, `slideUp` and `popIn` do
  not exist — the real surface is `Easing`, `animateStaggered` and
  `transitionPage`.
- **Coverage went from 12 of 50 exports to all 50.** Symbols whose internals
  are not yet modelled are declared with permissive types rather than omitted,
  so importing them no longer errors. These are deliberately loose and should
  be narrowed over time.
- Added `tests/unit/types.test.js`: asserts the `types` field resolves, that
  every shipped `.d.ts` parses via the TypeScript parser, and — the guard that
  would have caught all of the above — bidirectional parity between the
  runtime exports of `core/sdk.js` and the declarations in `core/sdk.d.ts`,
  so neither a missing declaration nor a phantom one can ship again.

### Fixed — out-of-the-box experience

- **`create-africode --template website` returned HTTP 500 on the first page
  load.** An unescaped backtick in template prose closed the `html` template
  literal, so a property access ran against the rendered result.
- **The tailwind starter crashed server-side**, importing `africode/...` from
  before the `@africode/core` rename.
- **Every scaffolded app 404'd its own stylesheet.** The dev server served
  static assets from the project root only, while its own templates place them
  under `src/`. Static assets now follow the same `hasSrc` convention pages do.
- **20 of 83 components were never registered.** `af-cta-banner`,
  `af-faq-accordion`, `af-carousel`, `af-product-card`, `af-newsletter-signup`
  and 15 others shipped and appeared in `COMPONENT_SCHEMA.json`, but
  `components/index.js` neither exported nor lazily mapped them, so they
  rendered as inert unknown elements.
- **`Layout()` loaded the unbundled SDK**, which reaches bare specifiers
  (`zod`) that no browser resolves, aborting component registration partway.
  The client script is now a `script` option defaulting to the bundled
  `dist/` build; pass `''` to omit it.
- Template import maps now point at `dist/` and include a trailing-slash entry
  so subpaths resolve.
- `af-feature-grid` and `af-kanga-card` set white panels without a text
  colour, making slotted content invisible on any dark-themed page.
- `examples/todo-app` silently dropped every write: `db.query(sql, params)`
  builds a prepared statement in Bun but never executes it.

### Changed — fintech modules now refuse to fake compliance

`LipaNambaJourney` and `AMLComplianceEngine` model the shape of a Bank of
Tanzania payment lifecycle but do not contact NIDA, TIPS or the FIU. Nine
methods previously returned plausible success: identity verification accepted
any 20-digit string, FIU screening flagged nobody, daily totals returned 0 so
every limit passed, TIPS submission fabricated a transaction id, and the
24-hour FIU reporting obligation was a log line.

**Breaking:** those methods now throw by default. Development requires an
explicit `{ mockCompliance: true }` / `{ mockReporting: true }`, which warns
per method and prefixes mock transaction ids with `MOCK_TIPS_`. This is
deliberate — the previous behaviour was to silently succeed.

### Changed — A2UI manifest describes how to call components

Every attribute was previously a bare `{"type": "string"}`. The manifest now
carries 29 enums, 164 defaults and 35 booleans, plus slots, events, CSS custom
properties and descriptions, recovered by static analysis that never asserts
what it cannot prove (`required: true` is never emitted). Build-time and
runtime extraction share one implementation, and output is reproducible so a
stale manifest is a visible diff.

`AGENTS.md` previously told agents to use three components that do not exist
and import from five paths that do not exist; corrected.

### Added

- `examples/landing-page` — a marketing site for a fictional payment
  orchestration company, built with 15 `af-*` components and patterns
  generated at render time. The six fixes above were all found by building it.
- 44 tests: starter templates must render, the catalog and registry must
  agree, and NIDA must reject forged signatures and altered payloads.
- `react` / `react-dom` declared as optional peer dependencies and marked
  external in the build, so `af-react` is shippable rather than silently
  excluded.

### Test Results

- 663 tests, 0 failures. Lint 0 errors. Build succeeds.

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

### Historical v3.0.0 notes

This historical entry records claims made for v3.0.0; it is not a production
readiness guarantee or a statement of current v5.0.15 capabilities. Consult the
current README and source before relying on any behavior described below.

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
