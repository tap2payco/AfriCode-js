# Middleware

AfriCode exports a `MiddlewareManager` and two small middleware factories:
`loggerMiddleware()` and `authMiddleware(options)`. They are functions for the
manager, not methods on an `app`/`createApp` API.

```javascript
import { MiddlewareManager, authMiddleware, loggerMiddleware } from '@africode/core';

const manager = new MiddlewareManager();
manager.use(loggerMiddleware(), 'request-logger').use(
  authMiddleware({
    protectedPaths: ['/admin'],
    authorize: async (context) => Boolean(context.session?.user),
  }),
  'admin-auth'
);

const response = await manager.run({
  req: request,
  pathname: new URL(request.url).pathname,
  session,
});
```

## Middleware contract

Each registered function receives the mutable context and may return:

- `undefined` or an empty object to continue;
- `{ context: { ...values } }` to merge values into the context;
- `{ response: response }` to stop the pipeline; or
- a `Response` directly to stop the pipeline.

`run(context)` resolves to the short-circuit `Response`, or `null` if the
pipeline completes. Middleware is executed in registration order. Exceptions
are logged and rethrown as `AfriCodeError`; they are not converted into a
success response.

The manager rejects overlapping `run()` calls on the same instance with
`MIDDLEWARE_ALREADY_RUNNING`. Take this into account if sharing an instance
between concurrent requests.

## Built-in factories

`loggerMiddleware()` writes the request method and `pathname` through the
framework logger.

`authMiddleware(options)` is an opt-in path guard. Options:

- `protectedPaths`: path prefixes that require authorization (default `[]`);
- `authorize(context)`: async or sync callback (default denies);
- `unauthorizedResponse(context)`: response factory (default HTTP 401).

It does not create sessions, validate passwords, or provide a complete
authentication system. Configure and test authorization for your own routes.

The runtime may also accept middleware through project configuration. Confirm
the exact configuration shape in `core/bun-runtime.js` and the selected
starter before relying on it.
