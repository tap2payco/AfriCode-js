# AfriCode IDE Guide

## Purpose

This document is the public-facing guide for IDE and editor workflows when using AfriCode.
It is included in the npm package so users downloading or installing `@africode/core` can access it directly from the package contents.

## What it contains

- Quick start for VS Code, WebStorm, and other modern IDEs
- Recommended extensions and settings for AfriCode development
- `bun` commands for development, build, and test
- How to work with file-based routing and Web Components
- Notes on the dual-license setup and public distribution

## Public Availability

This file is intentionally published with the package so IDE users can open it immediately after install.
It does not include the private `afrucode v0` secret guide.

## Recommended IDE setup

- Use **VS Code** or **any editor with TypeScript support**
- Enable `typescript.tsdk` if using a custom `typescript` version
- Install recommended extensions:
  - ESLint
  - Prettier
  - Bun Language Mode
  - GitHub Copilot or compatible AI assistant

## Key commands

```bash
bun install
bun run dev
bun run build
bun test
bun run scripts/a2ui-generator.js
```

## Branch workflow summary for public users

- `main`: Protected stable baseline and internal secret branch
- `develop`: Active integration branch for testing and new features
- `public`: Public release branch for npm and distributable content

## License note

The public package is distributed under the open source license in `LICENSE`.
The commercial enterprise terms are maintained separately in `LICENSE_COMMERCIAL` and are not part of the public npm package.
