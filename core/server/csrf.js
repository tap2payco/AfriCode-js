/**
 * AfriCode CSRF Protection Middleware
 *
 * Double-submit cookie pattern for CSRF protection.
 * Framework-level middleware — secure by default.
 *
 * How it works:
 * 1. Server generates a random CSRF token and sets it as a cookie
 * 2. Client reads the cookie and sends the token in a header (X-CSRF-Token)
 * 3. Server compares cookie token with header token
 * 4. If they match → request is from the legitimate client
 * 5. If they don't match → request is cross-site (blocked)
 *
 * Why double-submit cookie:
 * - No server-side session storage needed for the token
 * - Works with stateless APIs
 * - Compatible with single-page apps and server-rendered pages
 *
 * @module core/server/csrf
 */

import { CsrfError } from '../errors.js';
import { emitSecurityViolation } from '../config.js';

/**
 * Generate a cryptographically secure CSRF token
 * @returns {string} 32-byte hex token
 */
export function generateCsrfToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Create the CSRF cookie header string
 * @param {string} token - The CSRF token
 * @param {Object} [opts] - Options
 * @param {boolean} [opts.secure=false] - Set Secure flag (HTTPS only)
 * @param {string} [opts.sameSite='Strict'] - SameSite policy
 * @param {number} [opts.maxAge=86400] - Cookie max age in seconds (default: 24h)
 * @param {string} [opts.cookieName='csrf_token'] - Cookie name for the token
 * @returns {string} Set-Cookie header value
 */
export function createCsrfCookie(token, opts = {}) {
  const { secure = false, sameSite = 'Strict', maxAge = 86400, cookieName = 'csrf_token' } = opts;
  return `${cookieName}=${token}; Path=/; Max-Age=${maxAge}; SameSite=${sameSite}${secure ? '; Secure' : ''}`;
}

/**
 * Extract the CSRF token from the request cookie
 * @param {Request} request
 * @param {string} [cookieName='csrf_token'] - Cookie name holding the token
 * @returns {string|null}
 */
function getCsrfFromCookie(request, cookieName = 'csrf_token') {
  const cookieHeader = request.headers.get('Cookie');
  if (!cookieHeader) {return null;}

  const escaped = cookieName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  return match ? match[1] : null;
}

/**
 * CSRF Protection Middleware
 *
 * Validates that the CSRF token in the cookie matches the one in the header.
 * Only applies to state-changing methods (POST, PUT, PATCH, DELETE).
 * GET, HEAD, OPTIONS are safe methods and are not checked.
 *
 * @param {Object} [config] - Configuration
 * @param {string[]} [config.safeMethods=['GET', 'HEAD', 'OPTIONS']] - Methods that skip CSRF check
 * @param {string[]} [config.excludePaths=[]] - Paths that skip CSRF check (e.g. public APIs)
 * @param {string} [config.headerName='X-CSRF-Token'] - Header name for the token
 * @param {string} [config.cookieName='csrf_token'] - Cookie name for the token
 * @param {Function} [config.onFailure] - Custom failure handler (receives request, returns Response)
 *
 * @returns {Function} Middleware function: (request) => Response | null
 *
 * @example
 * // In your server setup:
 * const csrf = createCsrfMiddleware();
 *
 * // In your request handler:
 * const csrfError = csrf(request);
 * if (csrfError) return csrfError;
 *
 * @example
 * // With configuration:
 * const csrf = createCsrfMiddleware({
 *   excludePaths: ['/api/webhooks'],
 *   onFailure: (req) => new Response('Custom CSRF error', { status: 403 })
 * });
 */
export function createCsrfMiddleware(config = {}) {
  const {
    safeMethods = ['GET', 'HEAD', 'OPTIONS'],
    excludePaths = [],
    headerName = 'X-CSRF-Token',
    cookieName = 'csrf_token',
    onFailure = null
  } = config;

  /**
   * @param {Request} request
   * @returns {Response|null} Returns Response if CSRF fails, null if passes
   */
  return function csrfMiddleware(request) {
    const method = request.method.toUpperCase();

    // Safe methods don't need CSRF protection
    if (safeMethods.includes(method)) {
      return null;
    }

    // Check excluded paths
    const url = new URL(request.url);
    if (excludePaths.some(path => url.pathname.startsWith(path))) {
      return null;
    }

    // Get tokens
    const cookieToken = getCsrfFromCookie(request, cookieName);
    const headerToken = request.headers.get(headerName);

    // Both must exist
    if (!cookieToken || !headerToken) {
      const error = new CsrfError('missing');
      emitSecurityViolation(error);
      if (onFailure) {return onFailure(request);}
      return error.toResponse();
    }

    // Constant-time comparison to prevent timing attacks
    if (!timingSafeEqual(cookieToken, headerToken)) {
      const error = new CsrfError('mismatch');
      emitSecurityViolation(error);
      if (onFailure) {return onFailure(request);}
      return error.toResponse();
    }

    // CSRF check passed
    return null;
  };
}

/**
 * Constant-time string comparison to prevent timing attacks.
 * Both strings must be the same length for timing safety.
 *
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function timingSafeEqual(a, b) {
  if (a.length !== b.length) {return false;}

  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);

  // Use constant-time XOR comparison
  let result = 0;
  for (let i = 0; i < bufA.length; i++) {
    result |= bufA[i] ^ bufB[i];
  }

  return result === 0;
}

/**
 * Helper to inject CSRF token into a page response.
 * Sets the cookie and adds a meta tag for client-side access.
 *
 * @param {string} html - The HTML response body
 * @param {string} token - The CSRF token
 * @returns {{ html: string, cookie: string }} Modified HTML and cookie header
 *
 * @example
 * const token = generateCsrfToken();
 * const { html, cookie } = injectCsrfToken(pageHtml, token);
 * return new Response(html, {
 *   headers: {
 *     'Content-Type': 'text/html',
 *     'Set-Cookie': cookie
 *   }
 * });
 */
export function injectCsrfToken(html, token) {
  const metaTag = `<meta name="csrf-token" content="${token}">`;
  const modifiedHtml = html.replace('</head>', `  ${metaTag}\n</head>`);

  return {
    html: modifiedHtml,
    cookie: createCsrfCookie(token)
  };
}

export default { generateCsrfToken, createCsrfCookie, createCsrfMiddleware, injectCsrfToken };
