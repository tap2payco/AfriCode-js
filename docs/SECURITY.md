# 🛡️ AfriCode Security Posture

The AfriCode Framework is built with a zero-trust default. We bake standardized security topologies into the core of the framework rather than shifting the burden to plugin authors. This document details how AfriCode natively maps to critical **OWASP Top 10** specifications out-of-the-box.

---

## 1. Cross-Site Request Forgery (CSRF) Protection
By default, any `POST`, `PUT`, `DELETE` operations executed via AfriCode routing are protected by our baseline `CsrfError` architecture.

- **Mechanism**: The server stamps a secure, HttpOnly, SameSite strict session token in the client cookie and demands an exact symmetrical match inside the `X-CSRF-Token` header.
- **Handling**: If mismatched, the `core/errors.js` engine immediately throws a `CsrfError`, executing a 403 Forbidden intercept before your route logic ever fires.

## 2. Cross-Site Scripting (XSS) Hardening
Because AfriCode provides the `html` literal generator in `core/html.js` for executing template logic outside the React-DOM ecosystem, XSS vulnerabilities are highly targeted.

- **Mechanism**: The built-in framework pipeline (`escapeHtml()`) safely serializes injected string values interpolating into templates.
- **Developer Action**: *Always* rely on the `html\`` template literal when passing variables to strings targeting the client DOM. Raw string concatenation circumvents this XSS isolation.

## 3. Strict Input & Injection Validation
AfriCode leans strictly on schema-based validation. You cannot simply accept blind JSON payloads.

- **Mechanism**: Use `zod` schemas bound to route interceptors to map payload types cleanly.
- **URL Handling**: As demonstrated in `core/db.js`, URL paths (`avatar_url`, `demo_url`) are deeply scrubbed. A blank string inside a URL payload throws an immediate `InvalidUrlError`, cutting off downstream ORM ingestion bugs or blind injections.
- **Failsafe**: Schema breaches utilize the `ValidationError` system to bounce a clean 422 Unprocessable Entity array back to consumers without crashing external DB drivers.

## 4. Rate Limiting & DoS Defense
The core utilizes programmatic traffic throttling mapped to our structured `RateLimitError`.

- **Mechanism**: External connection flows violating standard bandwidth budgets hit the `SecurityError` inheritance tree and spit back `429 Too Many Requests` complete with intelligent `retryAfter` directives mapped into the JSON return headers.

## 5. Security Extensibility
If you are writing a plugin utilizing the `core/plugins/index.js` APIs, bind any dynamic security logic explicitly against the `onRequest` hook.
```javascript
africode.plugins.register({
   name: 'africode-advanced-firewall',
   version: '1.0.0',
   compatibleWith: '^2.5.0'
}, {
   onRequest: async ({ req }) => {
       // Deep packet IP inspection runs BEFORE route triggering!
       await assertIPScore(req); 
   }
});
```

> [!WARNING]
> **Production Requirement**
> Always enforce SSL (`HTTPS`) on the reverse-proxy layer (e.g., Nginx, Caddy) when running AfriCode. The internal CSRF architecture specifically requires `Secure` flags on the production cookies!
