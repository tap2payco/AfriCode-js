# Request identity and traffic helpers

The `requestAnalytics` export exposes `requestIdentityMiddleware(options)` and
`fraudDetectionMiddleware(options)`. These helpers are limited, in-memory
utilities. They are **not** a geolocation service, identity-verification
system, durable rate limiter, or fraud/compliance product.

```javascript
import { requestAnalytics } from '@africode/core';

const identify = requestAnalytics.requestIdentityMiddleware({
  logAllRequests: true,
});
const limit = requestAnalytics.fraudDetectionMiddleware({
  maxRequestsPerMinute: 60,
  blockBots: false,
});
```

Both functions return middleware that accepts the runtime context containing
`req` and `pathname`. `requestIdentityMiddleware` adds a `ctx.identity` object.
`fraudDetectionMiddleware` keeps per-process, in-memory request counts and can
return an HTTP 429 response; with `blockBots: true`, it may also reject user
agents matching a small set of bot-like patterns.

## Important limitations

- Country lookup currently returns `UNKNOWN`; `isAfrican` is always `false`.
- The request fingerprint is a simple, non-cryptographic hash. It is not a
  reliable identity or authentication factor.
- Proxy headers such as `x-forwarded-for` can be spoofed unless the deployment
  validates them at a trusted proxy.
- Request counts are local to one process and are not shared across instances.
  The map is not a durable or distributed rate limiter.
- The identity helper's `logSuspicious`, `logAfricanTraffic`, and
  `fraudDetection` options do not enable implemented geolocation or fraud
  analysis. The fraud helper's `suspiciousPatterns` option is not currently
  evaluated.
- Bot detection is based on user-agent text and can misclassify legitimate or
  automated clients.

Do not use these helpers as the only protection for sensitive endpoints or
financial transactions. Use a deployment-appropriate rate limiter, trusted
proxy configuration, and application-specific authorization.
