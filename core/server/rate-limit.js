/**
 * AfriCode Rate Limiting Middleware
 *
 * In-memory sliding window rate limiter for API endpoints.
 * Framework-level middleware — protect by default.
 *
 * Algorithm: Fixed window with sliding expiry
 * - Each client (identified by IP) gets a counter per window
 * - When the window expires, the counter resets
 * - If the counter exceeds the limit, requests are rejected with 429
 *
 * Limitations:
 * - In-memory only (resets on server restart)
 * - Single-process only (not shared across workers/instances)
 * - For production multi-instance environments, use Redis-backed rate limiting
 *
 * Future: This interface is designed so a Redis/KV adapter can be
 * swapped in without changing the middleware API.
 *
 * @module core/server/rate-limit
 */

import { RateLimitError } from '../errors.js';
import { emitRateLimit } from '../config.js';

/**
 * @typedef {Object} RateLimitConfig
 * @property {number} [windowMs=60000] - Time window in milliseconds (default: 1 minute)
 * @property {number} [maxRequests=60] - Maximum requests per window (default: 60)
 * @property {string} [message='Too many requests'] - Error message
 * @property {Function} [keyGenerator] - Custom key generator: (request, server) => string
 * @property {boolean | number} [trustProxy=false] - How many proxies of yours are in front (true = 1). Only then is X-Forwarded-For read
 * @property {string[]} [excludePaths=[]] - Paths that skip rate limiting
 * @property {Function} [onLimitReached] - Callback when limit is reached: (key, request) => void
 * @property {Object} [headers=true] - Include rate limit headers in response
 */

/**
 * In-memory rate limit store.
 * Maps client keys to their request tracking data.
 *
 * @type {Map<string, { count: number, resetAt: number }>}
 */
const store = new Map();

/**
 * Cleanup interval reference.
 * Periodically removes expired entries to prevent memory leaks.
 */
let cleanupInterval = null;

let warnedNoClientIp = false;

/**
 * The address a request came from, or null when it is unknown.
 *
 * X-Forwarded-For is written by the client and added to by each proxy, so only
 * the entries your own proxies added can be believed. `trustProxy` is how many
 * proxies there are (`true` means 1): that many are counted from the right.
 * Without it, the address of the connection is used, which cannot be forged.
 *
 * @param {Request} request
 * @param {{ trustProxy?: boolean | number, server?: import('bun').Server | null }} [options]
 * @returns {string | null}
 */
export function clientAddress(request, { trustProxy = false, server = null } = {}) {
  const proxies = Number(trustProxy) || 0;
  if (proxies > 0) {
    const forwarded = request.headers.get('X-Forwarded-For')?.split(',');
    const claimed =
      forwarded?.at(-Math.min(proxies, forwarded.length)) ?? request.headers.get('X-Real-IP');
    if (claimed?.trim()) {
      return claimed.trim();
    }
  }
  const address = server?.requestIP?.(request)?.address;
  return address ? address.replace(/^::ffff:(?=\d+\.)/i, '') : null;
}

/**
 * What to count against a limit. One IPv6 customer controls a whole /64, so
 * those addresses count together.
 */
export function clientNetwork(address) {
  if (!address.includes(':') || address.includes('.')) {
    return address;
  }
  const [head, tail] = address.toLowerCase().split('%')[0].split('::');
  const start = head ? head.split(':') : [];
  const end = tail ? tail.split(':') : [];
  const gap = tail === undefined ? 0 : Math.max(0, 8 - start.length - end.length);
  const groups = [...start, ...Array(gap).fill('0'), ...end].slice(0, 4);
  return `${groups.map((group) => group.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

/**
 * The key a client is rate limited under. When the address is unknown every
 * client shares one bucket, so the limit still applies.
 *
 * @param {Request} request
 * @param {{ trustProxy?: boolean | number, server?: import('bun').Server | null }} [options]
 * @returns {string}
 */
export function getClientKey(request, options = {}) {
  const address = clientAddress(request, options);
  if (address) {
    return clientNetwork(address);
  }

  if (!warnedNoClientIp) {
    warnedNoClientIp = true;
    console.warn(
      '[AfriCode] Rate limiter has no client address: pass the Bun server as limiter(request, server), ' +
        'or set trustProxy: true behind a proxy you control. All clients share one limit until then.'
    );
  }
  return 'global';
}

/**
 * Create a rate limiting middleware.
 *
 * @param {RateLimitConfig} [config] - Configuration
 * @returns {Function} Middleware function: (request) => { response: Response|null, headers: Record<string, string> }
 *
 * @example
 * // Basic usage — 60 requests per minute
 * const limiter = createRateLimiter();
 *
 * // In your Bun.serve fetch(request, server) handler:
 * const { response, headers } = limiter(request, server);
 * if (response) return response; // 429 Too Many Requests
 * // Add headers to your success response for transparency
 *
 * @example
 * // Custom limits for auth endpoints
 * const authLimiter = createRateLimiter({
 *   windowMs: 15 * 60 * 1000,  // 15 minutes
 *   maxRequests: 5,             // 5 attempts
 *   message: 'Too many login attempts. Please try again later.',
 *   onLimitReached: (key) => console.warn(`Rate limit reached for ${key}`)
 * });
 *
 * @example
 * // Skip rate limiting for certain paths
 * const limiter = createRateLimiter({
 *   excludePaths: ['/api/health', '/api/status']
 * });
 */
export function createRateLimiter(config = {}) {
  const {
    windowMs = 60 * 1000, // 1 minute
    maxRequests = 60, // 60 requests per window
    message = 'Too many requests. Please try again later.',
    trustProxy = false,
    keyGenerator = (request, server) => getClientKey(request, { trustProxy, server }),
    excludePaths = [],
    onLimitReached = null,
  } = config;

  // Start cleanup interval if not already running
  if (!cleanupInterval) {
    cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, data] of store.entries()) {
        if (now >= data.resetAt) {
          store.delete(key);
        }
      }
    }, windowMs);

    // Don't keep the process alive just for cleanup
    if (cleanupInterval.unref) {
      cleanupInterval.unref();
    }
  }

  /**
   * @param {Request} request
   * @param {object} [server] - The Bun server from the fetch handler, used for the client address
   * @returns {{ response: Response|null, headers: Record<string, string> }}
   */
  return function rateLimitMiddleware(request, server) {
    // Check excluded paths
    try {
      const url = new URL(request.url);
      if (excludePaths.some((path) => url.pathname.startsWith(path))) {
        return { response: null, headers: {} };
      }
    } catch {
      // Invalid URL, continue with rate limiting
    }

    const key = keyGenerator(request, server);
    const now = Date.now();

    // Get or create entry
    let entry = store.get(key);

    if (!entry || now >= entry.resetAt) {
      // Window expired or new client — reset
      entry = { count: 0, resetAt: now + windowMs };
      store.set(key, entry);
    }

    // Increment count
    entry.count++;

    // Build rate limit headers (always returned for transparency)
    const remaining = Math.max(0, maxRequests - entry.count);
    const resetAtSeconds = Math.ceil(entry.resetAt / 1000);
    const headers = {
      'X-RateLimit-Limit': String(maxRequests),
      'X-RateLimit-Remaining': String(remaining),
      'X-RateLimit-Reset': String(resetAtSeconds),
    };

    // Check if over limit
    if (entry.count > maxRequests) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);

      // Emit hook
      emitRateLimit(key, request);

      // Call user callback if provided
      if (onLimitReached) {
        onLimitReached(key, request);
      }

      const error = new RateLimitError(retryAfter, message);

      return {
        response: new Response(JSON.stringify(error.toJSON()), {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(retryAfter),
            ...headers,
          },
        }),
        headers,
      };
    }

    // Under limit — pass through
    return { response: null, headers };
  };
}

/**
 * Reset the rate limit store.
 * Useful for testing or administrative purposes.
 */
export function resetRateLimitStore() {
  store.clear();
}

/**
 * Get the current store size (number of tracked clients).
 * Useful for monitoring.
 *
 * @returns {number}
 */
export function getRateLimitStoreSize() {
  return store.size;
}

/**
 * Stop the cleanup interval.
 * Call this during server shutdown.
 */
export function stopRateLimitCleanup() {
  if (cleanupInterval) {
    clearInterval(cleanupInterval);
    cleanupInterval = null;
  }
}

export default {
  createRateLimiter,
  getClientKey,
  resetRateLimitStore,
  getRateLimitStoreSize,
  stopRateLimitCleanup,
};
