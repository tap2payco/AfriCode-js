/**
 * AfriCode — default HTTP security for BunHTTPServer
 *
 * On by default and configured under `security` in africode.config.js:
 *
 *   security: {
 *     headers: true,               // false, or { 'Header-Name': 'value' | false }
 *     contentSecurityPolicy: '…',  // string to replace the baseline, false to omit
 *     crossOriginProtection: true, // false, or { allowedOrigins: ['https://app.example'] }
 *     rateLimit: { windowMs: 60000, maxRequests: 300 }, // false to disable (off in dev)
 *     trustProxy: false,           // read X-Forwarded-For / X-Forwarded-Proto
 *   }
 *
 * @module core/server/security
 */

import { createRateLimiter, getClientKey } from './rate-limit.js';

/**
 * A CSP that blocks plugin content, <base> hijacking and framing by other
 * sites without restricting scripts or styles, so existing pages with inline
 * scripts and import maps keep working. Set your own policy for full XSS
 * protection.
 */
export const BASELINE_CSP = "base-uri 'self'; object-src 'none'; frame-ancestors 'self'";

const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Whether the client reached us over HTTPS, directly or through a trusted proxy. */
export function isHttpsRequest(req, { trustProxy = false } = {}) {
  if (new URL(req.url).protocol === 'https:') {
    return true;
  }
  return trustProxy && req.headers.get('x-forwarded-proto')?.split(',')[0].trim() === 'https';
}

/**
 * The security headers for one response.
 * @param {object} security - config.security
 * @param {{ https: boolean }} request
 * @returns {Record<string, string>}
 */
export function securityHeadersFor(security = {}, { https }) {
  if (security.headers === false) {
    return {};
  }

  const headers = { ...BASE_HEADERS };
  if (security.contentSecurityPolicy !== false) {
    headers['Content-Security-Policy'] = security.contentSecurityPolicy || BASELINE_CSP;
  }
  // Browsers ignore HSTS over plain HTTP, and sending it there would pin
  // localhost to HTTPS during development.
  if (https) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  }

  if (security.headers && typeof security.headers === 'object') {
    for (const [name, value] of Object.entries(security.headers)) {
      if (value === false || value === null) {
        delete headers[name];
      } else {
        headers[name] = String(value);
      }
    }
  }
  return headers;
}

/**
 * Add headers the response does not already set. A route's own header wins.
 * @returns {Response}
 */
export function applyHeaders(response, headers) {
  const entries = Object.entries(headers).filter(([name]) => !response.headers.has(name));
  if (entries.length === 0) {
    return response;
  }
  try {
    for (const [name, value] of entries) {
      response.headers.set(name, value);
    }
    return response;
  } catch {
    // Response.redirect() and fetched responses have immutable headers
    const copy = new Response(response.body, response);
    for (const [name, value] of entries) {
      copy.headers.set(name, value);
    }
    return copy;
  }
}

/**
 * Reject state-changing requests that a browser sent from another site.
 *
 * Uses Sec-Fetch-Site where the browser sends it, and otherwise compares the
 * Origin header with the Host the request was sent to. Requests with neither
 * header come from non-browser clients (curl, server-to-server webhooks) and
 * cannot carry a victim's cookies, so they pass. Same-origin fetch() and form
 * posts need no token.
 *
 * @param {Request} req
 * @param {{ allowedOrigins?: string[] }} [options]
 * @returns {Response | null} A 403 response, or null to continue
 */
export function crossOriginCheck(req, { allowedOrigins = [] } = {}) {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    return null;
  }

  const origin = req.headers.get('origin');
  if (origin && allowedOrigins.includes(origin)) {
    return null;
  }

  const fetchSite = req.headers.get('sec-fetch-site');
  if (fetchSite) {
    if (fetchSite === 'same-origin' || fetchSite === 'none') {
      return null;
    }
    return forbidden();
  }

  if (!origin) {
    return null;
  }
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    return forbidden();
  }
  const host = req.headers.get('host') || new URL(req.url).host;
  return originHost === host ? null : forbidden();
}

function forbidden() {
  return new Response(
    JSON.stringify({
      error: { code: 'CROSS_ORIGIN_REQUEST_BLOCKED', message: 'Cross-origin request blocked' },
    }),
    { status: 403, headers: { 'Content-Type': 'application/json' } }
  );
}

/**
 * Build the API rate limiter for a server, or null when disabled.
 * @param {object} security - config.security
 * @param {{ dev: boolean }} mode
 */
export function createApiRateLimiter(security = {}, { dev }) {
  const setting = security.rateLimit;
  if (setting === false || (dev && setting === undefined)) {
    return null;
  }
  const options = typeof setting === 'object' && setting ? setting : {};
  const trustProxy = options.trustProxy ?? security.trustProxy ?? false;
  return createRateLimiter({
    windowMs: options.windowMs ?? 60 * 1000,
    maxRequests: options.maxRequests ?? 300,
    trustProxy,
    keyGenerator: (request, server) => getClientKey(request, { trustProxy, server }),
  });
}
