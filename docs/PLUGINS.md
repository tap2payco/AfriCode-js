# Plugin registry

The package contains an experimental `AfriPluginRegistry` in
`core/plugins/index.js`. It is not exported from the package root and the Bun
runtime does not automatically invoke its hooks. Import the registry directly
and explicitly call `emit()` where your application needs it:

```javascript
import { AfriPluginRegistry } from '@africode/core/core/plugins/index.js';

const plugins = new AfriPluginRegistry({ mode: 'strict' });
plugins.register(
  {
    name: 'request-observer',
    version: '1.0.0',
    compatibleWith: '^5.0.0',
  },
  {
    onRequest: async ({ req, meta }) => {
      meta.startedAt = Date.now();
      console.log(req.method, req.url);
    },
  }
);

await plugins.emit('onRequest', {
  req: request,
  meta: {},
});
```

## Hooks

The registry currently recognizes `onConfigLoad`, `onComponentRegister`,
`onRouteRegister`, `onStateInit`, `onServerStart`, `onRequest`, `onResponse`,
`onError`, and `onCliCommandRegister`. The registry passes a hook-specific
context; inspect `_buildStableContext()` in `core/plugins/index.js` for its
current shape.

Plugins run in registration order. `mode: 'strict'` propagates hook errors;
the default `safe` mode logs them and attempts to emit `onError`. A 200 ms
timeout is implemented with `Promise.race()` and does not cancel a timed-out
handler.

## Limitations

- Hooks run in the same JavaScript process. This registry is not a sandbox or
  security boundary.
- Registering a plugin does not automatically attach it to the server, router,
  component loader, or CLI.
- Compatibility checking is a basic major-version warning, not full semantic
  version validation.
- The registry's fixed compatibility version may not match the installed
  package version. Verify behavior against source before relying on it.

Do not use the example as a substitute for application-level authorization,
validation, or isolation.
