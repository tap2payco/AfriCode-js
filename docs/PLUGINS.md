# 🔌 Building AfriCode Plugins

The AfriCode plugin architecture is **small, stable, and extensible**. Rather than allowing deep chaotic overrides, plugins are highly restricted event-driven engines governed by a strict lifecycle. 

## The Plugin Rules
1. **Manifests are Mandatory**: Every plugin must supply a valid `name`, `version`, and `compatibleWith` parameter. 
2. **Hook Validation**: You may only bind to the specific 9 hooks allowed by the core framework.
3. **Fail Safes**: Plugins that throw untrapped errors are securely isolated and will not be allowed to chain-crash the primary framework runtime.
4. **Deterministic Execution**: Plugins execute in the exact order they are registered by the developer in the central application configuration.

## Authorized Hooks 

AfriCode securely proxies state contexts across the boundary to these 9 strict endpoints:

| Hook Name | Expected Input Payload | Primary Use Case |
| :--- | :--- | :--- |
| `onConfigLoad` | `({ config })` | Validating environmental variables tracking plugin behavior or applying defaults. |
| `onComponentRegister` | `({ componentName, componentClass })` | Wrapping base components into higher-order analytics tracing structures strictly before registry tracking. |
| `onRouteRegister` | `({ addRoute, router })` | Registering API admin panels or documentation swagger domains. |
| `onStateInit` | `({ store })` | Syncing our core internal state-tree (`core/state.js`) into persistent locations like LocalStorage over the browser. |
| `onServerStart` | `({ port })` | Binding asynchronous WebSocket listeners adjacent to the primary API stream. |
| `onRequest` | `({ req, res, meta })` | In-flight route security. Extracting authorization tokens, validating against databases, or injecting structured metadata downstream. |
| `onResponse` | `({ req, res, meta })` | Telemetry mapping, attaching final `Set-Cookie` tokens, or calculating total trip request time latency. |
| `onError` | `({ error, source })` | Pushing crashes up to observability tools (Sentry, Datadog) securely via sidecars. |
| `onCliCommandRegister` | `({ registerCommand })` | Attaching auxiliary terminal workflows (e.g. `africode stripe:sync`). Overwriting existing standard commands (`dev`, `start`, `test`) is heavily restricted and securely blocked. |

---

## Tutorial: Building a "Logger" Plugin

We are going to construct a simple plugin that hooks into incoming traffic and intercepts all framework crashes.

### 1. Create the Plugin Structure
Create a new file: `my-logger.js`.
```javascript
export const LoggerManifest = {
    name: 'africode-logger-plugin',
    version: '1.0.0',
    compatibleWith: '^2.5.0' // Semantic targeting for the host framework!
};

export const LoggerHooks = {
    // Intercept when the router registers traffic
    onRequest: async ({ req, meta }) => {
        const start = performance.now();
        console.log(`[Logger] Received ${req.method} request targeting -> ${req.url}`);
        
        // Pass the start point down the stable context boundary
        meta.requestTimeStart = start; 
    },
    
    // Tap the trailing edge 
    onResponse: async ({ req, meta }) => {
        const latency = performance.now() - meta.requestTimeStart;
        console.log(`[Logger] Resolved ${req.method} in ${latency.toFixed(2)}ms`);
    },
    
    // Subscribe to isolated crashes
    onError: async ({ error, source }) => {
        console.error(`[CRITICAL] External Logging Service captured fault from ${source}:`, error);
    }
};
```

### 2. Attaching the Plugin to the Framework
In your main application root (`server.js`), pipe the plugin deeply into the static hook registry before the HTTP listeners activate.
```javascript
import { africode } from 'africode';
import { LoggerManifest, LoggerHooks } from './my-logger.js';

// Activate the plugin safely!
africode.plugins.register(LoggerManifest, LoggerHooks);

africode.start();
```

> [!IMPORTANT]
> If `LoggerHooks` attempts to execute code causing a crash, AfriCode intercepts it automatically to ensure `africode.start()` successfully binds to the port routing.
