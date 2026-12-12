# AfriCode IDE guide

AfriCode projects can be edited in VS Code or another JavaScript editor.
Install Bun and use the scripts declared in the selected project's
`package.json`; starter projects may expose different commands.

## VS Code setup

- Open the project root as the workspace.
- Install the Bun extension or configure the editor to use the project's Bun
  runtime.
- Use the repository's ESLint configuration if linting is configured.
- For AI assistance, follow the repository's [AGENTS.md](../AGENTS.md) and
  confirm APIs against the installed package source and component manifest.

## Common Bun commands

From the repository or generated project root, as applicable:

```sh
bun install
bun test
bun run build
```

For framework CLI commands, use the installed CLI's help output. Do not assume
every starter defines `dev`, `start`, `migrate`, or A2UI-generation scripts.

## Current documentation

- [README](../README.md): install, starters, routes, and components
- [Framework guide](../AFRICODE_FRAMEWORK_GUIDE.md): concise orientation
- [Component manifest](../COMPONENT_SCHEMA.json): registered component tags
- [Compliance status](compliance/african-compliance.md): fintech limitations

The package uses the MIT license in [`LICENSE`](../LICENSE). This guide makes
no claim about IDE-specific performance or compatibility beyond the tools
documented by the project.
