# AfriCode framework guide

This guide is a short entry point for the current AfriCode package. It
supersedes older v3/v4 setup instructions that described APIs no longer
present in the repository.

## Start here

1. Read the root [README](README.md) for installation, CLI starters, routes,
   components, tests, and current framework limitations.
2. Read [AGENTS.md](AGENTS.md) before generating AfriCode code.
3. Use the topic guides under [`docs/`](docs/), which should describe APIs
   present in the current source rather than planned or historical features.

For a local checkout, install dependencies with Bun and run the project's
scripts as listed in `package.json`:

```sh
bun install
bun test
bun run build
```

## Framework shape

- Bun is the supported runtime and package manager.
- The CLI creates starter projects and provides development/build commands.
- The server runtime serves file-based routes and static assets.
- UI components are browser Web Components registered by the package.
- The included SQLite helpers are Bun-specific and are not a general-purpose
  multi-database ORM.
- A2UI supports structured component messages; raw HTML payloads are not
  accepted.

## Important limitation

The fintech modules are scaffolding, not production integrations. The package
does not submit payments to TIPS, perform live NIDA lookups, screen against
FIU data, or file FIU reports. See
[the compliance status guide](docs/compliance/african-compliance.md) before
using any fintech example.

This guide intentionally avoids duplicating the full component catalog,
configuration schema, and version-specific API details. Check the source and
tests when a topic page does not match the installed package version.
