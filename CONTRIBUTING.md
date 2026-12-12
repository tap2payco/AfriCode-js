# Contributing to AfriCode

The Creotix Technologies team welcomes contributions to AfriCode, its open
source framework project.

> "Umoja ni nguvu." (Unity is strength.)

## Getting started

Use Bun 1.3.12 or newer and Git.

### 1. Prerequisites

- **Bun** (v1.3.12 or newer) - [Install Bun](https://bun.sh)
- **Git**

### 2. Setup

```bash
# Clone the repo
git clone https://github.com/tap2payco/AfriCode-js.git
cd AfriCode-js

# Install dependencies (Instantly with Bun)
bun install

# Run the checks used by the package
bun test
bun run build
```

To try a generated application, follow the current [README quick start](README.md#quick-start)
and use the scripts in that application's `package.json`.

## 🤝 How to Contribute

### Finding Something to Do

- **Beginners**: Look for issues labeled `good first issue`. Read the issue and confirm it is still open before starting.
- **Designers**: We need help expanding our **Cultural Patterns** library.
- **Engineers**: Check the current README, open issues, and source/tests for active work. Fintech integrations are not implemented; see the [compliance status](docs/compliance/african-compliance.md).

### Pull Request Process

1. Fork the repository and create a topic branch, following the [branching guide](docs/BRANCHING.md).
2. Keep changes focused and add or update tests for behavior changes.
3. Run `bun test` and `bun run build`.
4. Open a pull request describing the change and verification performed.

## 📐 Architecture Guide

- **`core/`**: The engine (SSR, Layouts, Base Classes).
- **`components/`**: The UI library (Web Components).
- **`bin/`**: The CLI tool.

## Community

Ask questions and share ideas in [GitHub Discussions](https://github.com/tap2payco/AfriCode-js/discussions).

## Code Ownership & Licensing

AfriCode is MIT licensed.

- The core framework is MIT licensed — see [LICENSE](LICENSE).
- By contributing, you agree that your contributions are licensed under the same terms.
