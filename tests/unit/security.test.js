import { describe, it, expect, beforeEach } from 'bun:test';
import { generateCsrfToken, createCsrfMiddleware, createCsrfCookie, injectCsrfToken } from '../../core/server/csrf.js';
import { createRateLimiter, resetRateLimitStore } from '../../core/server/rate-limit.js';

// ─────────────────────────────────────────────────────────────
// CSRF Protection
// ─────────────────────────────────────────────────────────────

describe('CSRF Protection', () => {
  describe('generateCsrfToken', () => {
    it('should generate a 64-character hex token', () => {
      const token = generateCsrfToken();
      expect(token).toHaveLength(64);
      expect(/^[a-f0-9]+$/.test(token)).toBe(true);
    });

    it('should generate unique tokens each time', () => {
      const token1 = generateCsrfToken();
      const token2 = generateCsrfToken();
      expect(token1).not.toBe(token2);
    });
  });

  describe('createCsrfCookie', () => {
    it('should create a cookie string with the token', () => {
      const cookie = createCsrfCookie('test-token-123');
      expect(cookie).toContain('csrf_token=test-token-123');
      expect(cookie).toContain('Path=/');
      expect(cookie).toContain('SameSite=Strict');
    });

    it('should include Secure flag when configured', () => {
      const cookie = createCsrfCookie('test-token', { secure: true });
      expect(cookie).toContain('; Secure');
    });
  });

  describe('createCsrfMiddleware', () => {
    const csrf = createCsrfMiddleware();
    const token = generateCsrfToken();

    it('should allow GET requests without CSRF token', () => {
      const request = new Request('http://localhost/api/users', { method: 'GET' });
      const result = csrf(request);
      expect(result).toBeNull();
    });

    it('should allow HEAD requests without CSRF token', () => {
      const request = new Request('http://localhost/api/users', { method: 'HEAD' });
      const result = csrf(request);
      expect(result).toBeNull();
    });

    it('should allow OPTIONS requests without CSRF token', () => {
      const request = new Request('http://localhost/api/users', { method: 'OPTIONS' });
      const result = csrf(request);
      expect(result).toBeNull();
    });

    it('should reject POST without CSRF token', () => {
      const request = new Request('http://localhost/api/users', { method: 'POST' });
      const result = csrf(request);
      expect(result).toBeInstanceOf(Response);
      expect(result.status).toBe(403);
    });

    it('should reject POST with mismatched tokens', () => {
      const request = new Request('http://localhost/api/users', {
        method: 'POST',
        headers: {
          'Cookie': `csrf_token=${token}`,
          'X-CSRF-Token': 'wrong-token'
        }
      });
      const result = csrf(request);
      expect(result).toBeInstanceOf(Response);
      expect(result.status).toBe(403);
    });

    it('should allow POST with matching tokens', () => {
      const request = new Request('http://localhost/api/users', {
        method: 'POST',
        headers: {
          'Cookie': `csrf_token=${token}`,
          'X-CSRF-Token': token
        }
      });
      const result = csrf(request);
      expect(result).toBeNull();
    });

    it('should reject DELETE without CSRF token', () => {
      const request = new Request('http://localhost/api/users/1', { method: 'DELETE' });
      const result = csrf(request);
      expect(result).toBeInstanceOf(Response);
      expect(result.status).toBe(403);
    });

    it('should allow DELETE with matching tokens', () => {
      const request = new Request('http://localhost/api/users/1', {
        method: 'DELETE',
        headers: {
          'Cookie': `csrf_token=${token}`,
          'X-CSRF-Token': token
        }
      });
      const result = csrf(request);
      expect(result).toBeNull();
    });
  });

  describe('createCsrfMiddleware with excludePaths', () => {
    const csrf = createCsrfMiddleware({
      excludePaths: ['/api/webhooks']
    });

    it('should skip CSRF check for excluded paths', () => {
      const request = new Request('http://localhost/api/webhooks/stripe', { method: 'POST' });
      const result = csrf(request);
      expect(result).toBeNull();
    });

    it('should still check CSRF for non-excluded paths', () => {
      const request = new Request('http://localhost/api/users', { method: 'POST' });
      const result = csrf(request);
      expect(result).toBeInstanceOf(Response);
      expect(result.status).toBe(403);
    });
  });

  describe('injectCsrfToken', () => {
    it('should inject meta tag with CSRF token into HTML', () => {
      const html = '<html><head><title>Test</title></head><body></body></html>';
      const token = 'test-csrf-token-abc';
      const result = injectCsrfToken(html, token);

      expect(result.html).toContain(`<meta name="csrf-token" content="${token}">`);
      expect(result.html).toContain('</head>');
      expect(result.cookie).toContain(`csrf_token=${token}`);
    });
  });
});

// ─────────────────────────────────────────────────────────────
// Rate Limiting
// ─────────────────────────────────────────────────────────────

describe('Rate Limiting', () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  describe('createRateLimiter', () => {
    it('should allow requests under the limit', () => {
      const limiter = createRateLimiter({ maxRequests: 5, windowMs: 60000 });
      const request = new Request('http://localhost/api/data');

      const { response } = limiter(request);
      expect(response).toBeNull();
    });

    it('should return rate limit headers', () => {
      const limiter = createRateLimiter({ maxRequests: 10, windowMs: 60000 });
      const request = new Request('http://localhost/api/data');

      const { headers } = limiter(request);
      expect(headers['X-RateLimit-Limit']).toBe('10');
      expect(headers['X-RateLimit-Remaining']).toBe('9');
      expect(headers['X-RateLimit-Reset']).toBeDefined();
    });

    it('should decrement remaining count with each request', () => {
      const limiter = createRateLimiter({ maxRequests: 5, windowMs: 60000 });
      const request = new Request('http://localhost/api/data');

      limiter(request); // 1
      limiter(request); // 2
      const { headers } = limiter(request); // 3

      expect(headers['X-RateLimit-Remaining']).toBe('2');
    });

    it('should return 429 when limit is exceeded', () => {
      const limiter = createRateLimiter({ maxRequests: 3, windowMs: 60000 });
      const request = new Request('http://localhost/api/data');

      limiter(request); // 1
      limiter(request); // 2
      limiter(request); // 3
      const { response } = limiter(request); // 4 — over limit

      expect(response).toBeInstanceOf(Response);
      expect(response.status).toBe(429);
    });

    it('should include Retry-After header when rate limited', async () => {
      const limiter = createRateLimiter({ maxRequests: 1, windowMs: 60000 });
      const request = new Request('http://localhost/api/data');

      limiter(request); // 1
      const { response } = limiter(request); // 2 — over limit

      expect(response.headers.get('Retry-After')).toBeDefined();
    });

    it('should include error message in response body', async () => {
      const limiter = createRateLimiter({
        maxRequests: 1,
        windowMs: 60000,
        message: 'Slow down!'
      });
      const request = new Request('http://localhost/api/data');

      limiter(request);
      const { response } = limiter(request);

      const body = await response.json();
      expect(body.error.code).toBe('RATE_LIMIT_EXCEEDED');
      expect(body.error.message).toBe('Slow down!');
    });
  });

  describe('createRateLimiter with excludePaths', () => {
    it('should skip rate limiting for excluded paths', () => {
      const limiter = createRateLimiter({
        maxRequests: 1,
        windowMs: 60000,
        excludePaths: ['/api/health']
      });

      const healthRequest = new Request('http://localhost/api/health');

      // Should never be rate limited
      limiter(healthRequest);
      limiter(healthRequest);
      const { response } = limiter(healthRequest);

      expect(response).toBeNull();
    });
  });

  describe('createRateLimiter with onLimitReached', () => {
    it('should call onLimitReached callback when limit is exceeded', () => {
      let limitKey = null;
      const limiter = createRateLimiter({
        maxRequests: 1,
        windowMs: 60000,
        onLimitReached: (key) => { limitKey = key; }
      });
      const request = new Request('http://localhost/api/data');

      limiter(request);
      limiter(request); // Exceeds limit

      expect(limitKey).toBeDefined();
    });
  });
});
