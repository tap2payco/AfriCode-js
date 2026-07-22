# AfriCode Framework Handoff for Gemini

## Purpose
This document summarizes the current AfriCode framework state so Gemini can help plan updates, improve the starter experience, and extend the framework consistently.

## 1. What the framework is
AfriCode is a Bun-native full-stack framework focused on:
- Bun runtime and ESM JavaScript
- Web Components-based UI
- File-based routing and starter templates
- AI-safe component usage patterns
- Fintech-oriented scaffolding and compliance concepts

## 2. Current package identity
- Package name: @africode/core
- Current version: 5.0.8
- Main entrypoints:
  - core/sdk.js
  - components/index.js
  - bin/africode.js

## 3. Core architecture
The framework currently includes a mix of:
- CLI scaffolding and starter generation
- component registry and UI components
- starter templates for general, fintech, website, dashboard, tailwind, react, and 3d use cases
- docs and guidance for agents and contributors

### Important runtime files
- [bin/africode.js](bin/africode.js) — main CLI entrypoint
- [bin/create-africode.js](bin/create-africode.js) — scaffold generator
- [components/index.js](components/index.js) — component registry
- [core/sdk.js](core/sdk.js) — main framework export
- [AGENTS.md](AGENTS.md) — agent-facing framework rules
- [COMPONENT_SCHEMA.json](COMPONENT_SCHEMA.json) — approved component manifest

## 4. Current starter-template system
The scaffold flow supports multiple starter families:
- starter
- starter-tailwind
- starter-react
- starter-fintech
- starter-website
- starter-dashboard
- starter-3d

### Current starter structure
Each starter template generally contains:
- package.json
- africode.config.js
- .env.example
- src/index.js
- src/pages/index.js
- src/pages/index.html
- src/styles/main.css

### Recent improvements made
- Added fintech, website, and dashboard starter families
- Added interactive starter selection in the CLI
- Fixed CLI wrapper generation so generated projects can use the installed package entrypoint
- Updated starter imports to resolve from @africode/core

## 5. Current known status
The framework is progressing from simple scaffolding toward a more complete starter experience.

### What is working
- CLI scaffolding works for the starter families
- Regression tests for starter templates pass
- Fresh starter projects can be generated successfully

### What remains to be improved
- The fintech starter is still a minimal scaffold, not a full payment platform
- The generated starter still needs richer app structure and real fintech flows
- Dev experience can be further polished with better interactive prompts, richer templates, and better docs

## 6. Key files to inspect for updates
- [README.md](README.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)
- [AGENTS.md](AGENTS.md)
- [bin/create-africode.js](bin/create-africode.js)
- [templates/starter-fintech/package.json](templates/starter-fintech/package.json)
- [templates/starter-fintech/src/pages/index.js](templates/starter-fintech/src/pages/index.js)
- [templates/starter-fintech/src/pages/index.html](templates/starter-fintech/src/pages/index.html)
- [templates/starter-fintech/src/index.js](templates/starter-fintech/src/index.js)

## 7. Suggested next directions for Gemini
Gemini could help with:
1. Making the starters more complete and production-ready
2. Adding richer fintech screens such as wallet, transfer, and onboarding flows
3. Improving the CLI onboarding experience
4. Adding better generated app structure for backend/API routes
5. Tightening integration between components, routing, and the starter templates

## 8. Verification notes
Recent verification evidence:
- Starter regression suite: 75 tests passed, 0 failed
- Scaffold creation for the fintech template completed successfully

If you want, I can next turn this into a more polished product brief or a developer-facing upgrade roadmap for Gemini.
