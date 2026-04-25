#!/usr/bin/env bun

import { describe, it, expect } from 'bun:test';
import {
    MiddlewareApp,
    cors,
    logging,
    authRequired,
    rateLimit,
    validateContentType,
    securityHeaders
} from '../../core/server/middleware.js';

describe('Middleware Pipeline', () => {
    describe('MiddlewareApp', () => {
        it('should execute middlewares in order', async () => {
            const app = new MiddlewareApp();
            const order = [];

            app.use(async (req, res, next) => {
                order.push('middleware1');
                await next();
                order.push('middleware1-after');
            });

            app.use(async (req, res, next) => {
                order.push('middleware2');
                await next();
                order.push('middleware2-after');
            });

            const mockReq = new Request('http://localhost/test');
            const mockRes = new Response();

            await app.executeMiddlewares(mockReq, mockRes);

            expect(order).toEqual(['middleware1', 'middleware2', 'middleware2-after', 'middleware1-after']);
        });

        it('should allow middleware chaining', async () => {
            const app = new MiddlewareApp();
            const result = app
                .use(async (req, res, next) => await next())
                .use(async (req, res, next) => await next());

            expect(result).toBe(app);
        });

        it('should throw if middleware is not a function', () => {
            const app = new MiddlewareApp();
            expect(() => app.use('not a function')).toThrow();
        });

        it('should handle errors with error handlers', async () => {
            const app = new MiddlewareApp();
            const errors = [];

            app.use(async () => {
                throw new Error('Test error');
            });

            app.onError((error, req, res) => {
                errors.push(error.message);
            });

            const mockReq = new Request('http://localhost/test');
            const mockRes = new Response();

            await app.executeMiddlewares(mockReq, mockRes);
            expect(errors).toContain('Test error');
        });
    });

    describe('CORS Middleware', () => {
        it('should set CORS headers for allowed origin', async () => {
            const middleware = cors({ origin: 'https://example.com' });
            const mockReq = new Request('http://localhost/api', {
                headers: { 'origin': 'https://example.com' }
            });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {});

            expect(mockRes.headers.get('Access-Control-Allow-Origin')).toBe('https://example.com');
            expect(mockRes.headers.get('Access-Control-Allow-Methods')).toBeTruthy();
        });

        it('should handle OPTIONS preflight requests', async () => {
            const middleware = cors({ origin: '*' });
            const mockReq = new Request('http://localhost/api', { method: 'OPTIONS' });
            const mockRes = new Response();

            const result = await middleware(mockReq, mockRes, async () => {});
            // OPTIONS should be handled by returning early
        });

        it('should allow wildcard origin', async () => {
            const middleware = cors({ origin: '*' });
            const mockReq = new Request('http://localhost/api', {
                headers: { 'origin': 'https://any-domain.com' }
            });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {});

            expect(mockRes.headers.get('Access-Control-Allow-Origin')).toBeTruthy();
        });

        it('should support array of allowed origins', async () => {
            const middleware = cors({ origin: ['https://example.com', 'https://trusted.com'] });
            const mockReq = new Request('http://localhost/api', {
                headers: { 'origin': 'https://example.com' }
            });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {});

            expect(mockRes.headers.get('Access-Control-Allow-Origin')).toBe('https://example.com');
        });

        it('should set credentials header when enabled', async () => {
            const middleware = cors({ origin: '*', credentials: true });
            const mockReq = new Request('http://localhost/api');
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {});

            expect(mockRes.headers.get('Access-Control-Allow-Credentials')).toBe('true');
        });
    });

    describe('Logging Middleware', () => {
        it('should log requests in combined format', async () => {
            const logs = [];
            const middleware = logging({
                logFn: (msg) => logs.push(msg)
            });

            const mockReq = new Request('http://localhost/api/users', { method: 'GET' });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {});

            expect(logs.length).toBe(1);
            expect(logs[0]).toContain('GET');
            expect(logs[0]).toContain('/api/users');
        });

        it('should include request duration in log', async () => {
            const logs = [];
            const middleware = logging({
                logFn: (msg) => logs.push(msg)
            });

            const mockReq = new Request('http://localhost/test', { method: 'POST' });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {
                await new Promise(resolve => setTimeout(resolve, 50));
            });

            expect(logs[0]).toContain('ms');
        });

        it('should support JSON format logging', async () => {
            const logs = [];
            const middleware = logging({
                format: 'json',
                logFn: (msg) => logs.push(JSON.parse(msg))
            });

            const mockReq = new Request('http://localhost/api', { method: 'GET' });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {});

            expect(logs[0].method).toBe('GET');
            expect(logs[0].pathname).toBe('/api');
            expect(logs[0].duration).toBeDefined();
        });
    });

    describe('Authentication Required Middleware', () => {
        it('should reject requests without session cookie', async () => {
            const middleware = authRequired();
            const mockReq = new Request('http://localhost/api');
            const mockRes = new Response();

            const result = await middleware(mockReq, mockRes, async () => {});

            expect(result.status).toBe(401);
        });

        it('should extract session ID from cookies', async () => {
            const middleware = authRequired();
            const mockReq = new Request('http://localhost/api', {
                headers: { 'Cookie': 'session_id=abc123xyz; other=value' }
            });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {});

            expect(mockReq.sessionId).toBe('abc123xyz');
        });

        it('should allow next middleware when authenticated', async () => {
            const middleware = authRequired();
            let nextCalled = false;

            const mockReq = new Request('http://localhost/api', {
                headers: { 'Cookie': 'session_id=valid-token' }
            });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {
                nextCalled = true;
            });

            expect(nextCalled).toBe(true);
        });
    });

    describe('Rate Limit Middleware', () => {
        it('should allow requests within limit', async () => {
            const middleware = rateLimit({ maxRequests: 5, windowMs: 1000 });
            const mockReq = new Request('http://localhost/api', {
                headers: { 'x-forwarded-for': '192.168.1.1' }
            });

            for (let i = 0; i < 5; i++) {
                const res = new Response();
                await middleware(mockReq, res, async () => {});
                expect(res.headers.get('X-RateLimit-Remaining')).toBeDefined();
            }
        });

        it('should reject requests exceeding limit', async () => {
            const middleware = rateLimit({ maxRequests: 2, windowMs: 1000 });
            const mockReq = new Request('http://localhost/api', {
                headers: { 'x-forwarded-for': '192.168.1.2' }
            });

            // Use up the limit
            await middleware(mockReq, new Response(), async () => {});
            await middleware(mockReq, new Response(), async () => {});

            // This one should be rejected
            const result = await middleware(mockReq, new Response(), async () => {});
            expect(result.status).toBe(429);
        });

        it('should track requests per IP', async () => {
            const middleware = rateLimit({ maxRequests: 1, windowMs: 1000 });

            const req1 = new Request('http://localhost/api', {
                headers: { 'x-forwarded-for': '192.168.1.1' }
            });
            const req2 = new Request('http://localhost/api', {
                headers: { 'x-forwarded-for': '192.168.1.2' }
            });

            const res1 = new Response();
            const res2a = new Response();
            const res2b = new Response();

            await middleware(req1, res1, async () => {});
            await middleware(req2, res2a, async () => {});

            // Second request from req2 should fail
            const result = await middleware(req2, res2b, async () => {});
            expect(result.status).toBe(429);
        });
    });

    describe('Content Type Validation Middleware', () => {
        it('should allow valid content types', async () => {
            const middleware = validateContentType(['application/json']);
            let nextCalled = false;

            const mockReq = new Request('http://localhost/api', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {
                nextCalled = true;
            });

            expect(nextCalled).toBe(true);
        });

        it('should reject invalid content types', async () => {
            const middleware = validateContentType(['application/json']);

            const mockReq = new Request('http://localhost/api', {
                method: 'POST',
                headers: { 'Content-Type': 'text/html' }
            });
            const mockRes = new Response();

            const result = await middleware(mockReq, mockRes, async () => {});
            expect(result.status).toBe(415);
        });

        it('should skip validation for GET requests', async () => {
            const middleware = validateContentType(['application/json']);
            let nextCalled = false;

            const mockReq = new Request('http://localhost/api', {
                method: 'GET',
                headers: { 'Content-Type': 'text/html' }
            });
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {
                nextCalled = true;
            });

            expect(nextCalled).toBe(true);
        });
    });

    describe('Security Headers Middleware', () => {
        it('should set security headers', async () => {
            const middleware = securityHeaders();
            const mockReq = new Request('http://localhost/');
            const mockRes = new Response();

            await middleware(mockReq, mockRes, async () => {});

            expect(mockRes.headers.get('X-Content-Type-Options')).toBe('nosniff');
            expect(mockRes.headers.get('X-Frame-Options')).toBe('DENY');
            expect(mockRes.headers.get('X-XSS-Protection')).toBeTruthy();
            expect(mockRes.headers.get('Strict-Transport-Security')).toBeTruthy();
            expect(mockRes.headers.get('Content-Security-Policy')).toBeTruthy();
        });
    });
});

console.log('✅ Middleware tests defined');
