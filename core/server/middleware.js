/**
 * AfriCode Middleware Pipeline
 * 
 * Chainable middleware system for cross-cutting concerns:
 * - CORS handling
 * - Request logging
 * - Authentication checks
 * - Rate limiting
 * - Error handling
 * 
 * Usage:
 * ```javascript
 * const app = new MiddlewareApp();
 * app.use(cors({ origin: 'https://example.com' }));
 * app.use(logging());
 * app.use(authRequired());
 * app.listen(3000);
 * ```
 */

export class MiddlewareApp {
    constructor() {
        this.middlewares = [];
        this.errorHandlers = [];
    }

    /**
     * Register a middleware function
     * Middleware receives (request, response, next) and can:
     * - Modify request/response
     * - Call next() to continue
     * - Return a response to short-circuit
     */
    use(middleware) {
        if (typeof middleware !== 'function') {
            throw new Error('Middleware must be a function');
        }
        this.middlewares.push(middleware);
        return this; // Enable chaining
    }

    /**
     * Register error handling middleware
     */
    onError(handler) {
        if (typeof handler !== 'function') {
            throw new Error('Error handler must be a function');
        }
        this.errorHandlers.push(handler);
        return this;
    }

    /**
     * Execute middleware chain
     */
    async executeMiddlewares(request, response) {
        let index = 0;

        const next = async () => {
            if (index >= this.middlewares.length) {
                return; // End of chain
            }

            const middleware = this.middlewares[index++];
            try {
                await middleware(request, response, next);
            } catch (error) {
                // Call error handlers
                for (const handler of this.errorHandlers) {
                    await handler(error, request, response);
                }
            }
        };

        await next();
    }

    /**
     * Start HTTP server
     */
    listen(port = 3000, callback) {
        const server = Bun.serve({
            port,
            fetch: async (request) => {
                const response = new Response();
                await this.executeMiddlewares(request, response);
                return response;
            }
        });

        console.log(`[Middleware] Server listening on port ${port}`);
        if (callback) callback();
        return server;
    }
}

/**
 * Built-in Middleware Functions
 */

/**
 * CORS Middleware
 * Handles Cross-Origin Resource Sharing
 */
export function cors(options = {}) {
    const {
        origin = '*',
        methods = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders = ['Content-Type', 'Authorization'],
        credentials = false,
        maxAge = 3600
    } = options;

    return async (request, response, next) => {
        const requestOrigin = request.headers.get('origin');

        // Check if origin is allowed
        let allowOrigin = false;
        if (origin === '*') {
            allowOrigin = true;
        } else if (Array.isArray(origin)) {
            allowOrigin = origin.includes(requestOrigin);
        } else if (typeof origin === 'function') {
            allowOrigin = origin(requestOrigin);
        } else {
            allowOrigin = origin === requestOrigin;
        }

        if (allowOrigin) {
            response.headers.set('Access-Control-Allow-Origin', requestOrigin || '*');
            response.headers.set('Access-Control-Allow-Methods', methods.join(', '));
            response.headers.set('Access-Control-Allow-Headers', allowedHeaders.join(', '));
            response.headers.set('Access-Control-Max-Age', maxAge.toString());
            
            if (credentials) {
                response.headers.set('Access-Control-Allow-Credentials', 'true');
            }
        }

        // Handle preflight requests
        if (request.method === 'OPTIONS') {
            return new Response(null, { status: 204 });
        }

        await next();
    };
}

/**
 * Request Logging Middleware
 */
export function logging(options = {}) {
    const {
        format = 'combined',
        logFn = console.log
    } = options;

    return async (request, response, next) => {
        const startTime = Date.now();
        const method = request.method;
        const url = new URL(request.url);
        const pathname = url.pathname;

        await next();

        const duration = Date.now() - startTime;
        const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';

        if (format === 'json') {
            logFn(JSON.stringify({
                ip,
                method,
                pathname,
                duration,
                timestamp: new Date().toISOString()
            }));
        } else if (format === 'combined') {
            logFn(`[${new Date().toISOString()}] ${ip} - ${method} ${pathname} - ${duration}ms`);
        } else {
            logFn(`[${new Date().toISOString()}] ${method} ${pathname} - ${duration}ms`);
        }
    };
}

/**
 * Authentication Required Middleware
 */
export function authRequired() {
    return async (request, response, next) => {
        // Extract session from cookies
        const cookieHeader = request.headers.get('Cookie');
        if (!cookieHeader) {
            return new Response(
                JSON.stringify({ error: 'Unauthorized' }),
                { status: 401, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const sessionMatch = cookieHeader.match(/session_id=([^;]+)/);
        if (!sessionMatch) {
            return new Response(
                JSON.stringify({ error: 'Unauthorized' }),
                { status: 401, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Attach session ID to request for later use
        request.sessionId = sessionMatch[1];

        await next();
    };
}

/**
 * Rate Limiting Middleware
 */
export function rateLimit(options = {}) {
    const {
        maxRequests = 100,
        windowMs = 60000, // 1 minute
        keyGenerator = (request) => request.headers.get('x-forwarded-for') || '127.0.0.1'
    } = options;

    const store = new Map();

    return async (request, response, next) => {
        const key = keyGenerator(request);
        const now = Date.now();
        const record = store.get(key);

        // Clean up old records
        if (record && now - record.resetTime > windowMs) {
            store.delete(key);
        }

        // Check if limit exceeded
        const current = store.get(key) || { count: 0, resetTime: now };
        if (current.count >= maxRequests) {
            return new Response(
                JSON.stringify({ error: 'Rate limit exceeded' }),
                { status: 429, headers: { 'Content-Type': 'application/json' } }
            );
        }

        current.count++;
        store.set(key, current);

        // Add rate limit headers
        response.headers.set('X-RateLimit-Limit', maxRequests.toString());
        response.headers.set('X-RateLimit-Remaining', (maxRequests - current.count).toString());
        response.headers.set('X-RateLimit-Reset', (current.resetTime + windowMs).toString());

        await next();
    };
}

/**
 * Error Handling Middleware
 */
export function errorHandler() {
    return async (error, request, response) => {
        console.error('[Error]', error);

        const statusCode = error.status || 500;
        const message = error.message || 'Internal Server Error';

        response.status = statusCode;
        response.headers.set('Content-Type', 'application/json');
        
        return new Response(
            JSON.stringify({
                error: message,
                status: statusCode,
                timestamp: new Date().toISOString()
            }),
            { status: statusCode, headers: { 'Content-Type': 'application/json' } }
        );
    };
}

/**
 * Content Type Validation Middleware
 */
export function validateContentType(acceptedTypes = ['application/json']) {
    return async (request, response, next) => {
        if (request.method === 'POST' || request.method === 'PUT') {
            const contentType = request.headers.get('Content-Type')?.split(';')[0];
            if (!acceptedTypes.includes(contentType)) {
                return new Response(
                    JSON.stringify({ error: 'Unsupported Content-Type' }),
                    { status: 415, headers: { 'Content-Type': 'application/json' } }
                );
            }
        }
        await next();
    };
}

/**
 * Security Headers Middleware
 */
export function securityHeaders() {
    return async (request, response, next) => {
        response.headers.set('X-Content-Type-Options', 'nosniff');
        response.headers.set('X-Frame-Options', 'DENY');
        response.headers.set('X-XSS-Protection', '1; mode=block');
        response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        response.headers.set('Content-Security-Policy', "default-src 'self'");
        response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

        await next();
    };
}

export default {
    MiddlewareApp,
    cors,
    logging,
    authRequired,
    rateLimit,
    errorHandler,
    validateContentType,
    securityHeaders
};
