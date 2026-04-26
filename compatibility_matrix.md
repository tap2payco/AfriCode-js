# AfriCode Ecosystem Compatibility Matrix

This matrix evaluates AfriCode v4.0.0's compatibility with mainstream JavaScript and TypeScript ecosystem tools. The assessment covers installation, runtime execution, build pipeline compatibility, developer experience (DX), and theme integration.

## Compatibility Matrix

| Tool/Library        | Priority Tier | Install Status | Runtime Status      | Build Status           | DX Status | Theme Compatibility        | Recommendation       |
| :------------------ | :------------ | :------------- | :------------------ | :--------------------- | :-------- | :------------------------- | :------------------- |
| **TypeScript**      | Tier 1        | ✅ Native      | ✅ Native           | ✅ Native (Bun)        | Excellent | N/A                        | **Supported Now**    |
| **Zod**             | Tier 1        | ✅ Clean       | ✅ Native           | ✅ Clean               | Excellent | N/A                        | **Supported Now**    |
| **Motion (Framer)** | Tier 1        | ✅ Clean       | ✅ Native (DOM)     | ✅ Clean               | Good      | Excellent                  | **Supported Now**    |
| **Three.js**        | Tier 2        | ✅ Clean       | ✅ Native           | ✅ Clean               | Excellent | Good (Manual via CSS vars) | **Supported Now**    |
| **GSAP**            | Tier 2        | ✅ Clean       | ✅ Native           | ✅ Clean               | Excellent | Good                       | **Supported Now**    |
| **React**           | Tier 1        | ✅ Clean       | ⚠️ Needs Wrapper    | ✅ Clean (JSX via Bun) | Fair      | Needs Bridge               | **Partially Viable** |
| **Tailwind CSS**    | Tier 1        | ✅ Clean       | ⚠️ Shadow DOM Block | ⚠️ Extra Build Step    | Fair      | Needs Config               | **Partially Viable** |
| **Vue**             | Tier 1        | ✅ Clean       | ⚠️ Needs Wrapper    | ❌ Missing SFC Plugin  | Poor      | Needs Bridge               | **Partially Viable** |
| **TanStack Query**  | Tier 2        | ✅ Clean       | ⚠️ Vanilla Only     | ✅ Clean               | Fair      | N/A                        | **Partially Viable** |
| **Vite**            | Tier 1        | ❌ Conflict    | ❌ Conflict         | ❌ Conflict            | Poor      | N/A                        | **Incompatible**     |
| **Next.js**         | Tier 1        | ❌ Conflict    | ❌ Conflict         | ❌ Conflict            | Poor      | N/A                        | **Incompatible**     |
| **React Router**    | Tier 2        | ❌ Conflict    | ❌ Conflict         | ❌ Conflict            | Poor      | N/A                        | **Incompatible**     |

---

## 1. Fully Viable Now (Works flawlessly out of the box)

- **TypeScript & Zod:** Because AfriCode relies entirely on the Bun runtime, standard TS/JS libraries work natively with zero configuration. Validation, DTOs, and strict typing are a seamless experience.
- **Framer Motion / Motion:** By utilizing `framer-motion/dom` within a custom `<af-motion>` Web Component wrapper, complex hardware-accelerated spring animations execute flawlessly without requiring React.
- **Three.js & GSAP:** Vanilla canvas manipulation libraries are fully supported. They can be safely initialized inside the `connectedCallback` of any `AfriCodeComponent` utilizing the local Shadow Root.

## 2. Partially Viable (Requires caveats, wrappers, or manual config)

- **Tailwind CSS:** Tailwind's reliance on global utility classes fundamentally clashes with Web Component Shadow DOM encapsulation. To use Tailwind, developers must configure Tailwind to output a standalone CSS file and dynamically inject it into `AfriCodeComponent.styleCache` as a `CSSStyleSheet`.
- **React:** `Bun.build` handles JSX transpilation perfectly. However, integrating React requires developers to use `createRoot` inside a Web Component's Shadow Root (`<af-react-wrapper>`). React Context and AfriCode's global state (`$store`) do not sync automatically and require a manual bridge.
- **Vue:** While vanilla Vue works similarly to React, Vue's standard Single File Components (`.vue`) require a specific `Bun.build` plugin which AfriCode does not currently ship by default.
- **TanStack Query:** `query-core` (the vanilla engine) works fine, but developers cannot use the React/Vue specific wrapper packages easily.

## 3. Blocked / Incompatible (Architectural Clashes)

- **Next.js, Vite, & React Router:** These tools are fundamentally redundant. AfriCode is its own full-stack meta-framework containing its own file-based routing engine (`core/router.js`), Hot Module Replacement server (`core/hmr.js`), and build pipeline (`core/cli/commands/build.js`). Attempting to use Vite or Next.js alongside AfriCode is an architectural conflict.

---

## Strategic Roadmap Recommendations

### Framework Improvements Needed

1. **Tailwind CSS Adapter:** Introduce a first-party `@africode/tailwind` adapter that automatically compiles Tailwind utilities and injects them into the `AfriCodeComponent` global style cache. This will drastically improve DX for modern utility-first developers.
2. **Vue SFC Plugin:** Update `core/cli/commands/build.js` to officially support `.vue` and `.svelte` compilation plugins natively.

### Starter-Template Improvements Needed

1. **Framework-Specific Starters:** Introduce new starters via CLI:
   - `bun run bin/africode.js create my-app --template react` (Scaffolds React wrappers natively)
   - `bun run bin/africode.js create my-app --template tailwind` (Pre-configures Tailwind styling injections)

### Recommended Action Plan Order

1. **Framework Core:** Implement the Tailwind `ConstructableStyleSheet` injector.
2. **Starter Templates:** Roll out the React and Tailwind specific CLI templates.
3. **Future First-Party Libraries:** Develop `@africode/query` to provide a native TanStack Query equivalent tailored for AfriCode's `$store`.
