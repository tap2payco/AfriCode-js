/**
 * AfriCode Demo API — Service Registry
 *
 * A credible production-style API that proves:
 *   1. Routing works (static + dynamic + plugin-injected)
 *   2. Validation works (Zod schema enforcement)
 *   3. Auth/security work (session, rate limiting)
 *   4. Plugins extend behavior (metrics, docs)
 *   5. Dev experience is clean and predictable
 *
 * Request Flow:
 *   Incoming Request → Rate Limiter → Plugin onRequest → Route Resolution
 *     → Handler (schema validation → service → db) → Plugin onResponse → Response
 */
import { appConfig } from './config/app.config.js';
import { resolveRoute, addRoute } from './routes/index.js';
import { handleError } from './middleware/error-handler.js';

// --- Framework Imports ---
import { resolve } from 'path';
const frameworkRoot = resolve(import.meta.dir, '..', '..', '..');
const { AfriPluginRegistry } = await import(resolve(frameworkRoot, 'core', 'plugins', 'index.js'));
const { createRateLimiter } = await import(resolve(frameworkRoot, 'core', 'server', 'rate-limit.js'));

// --- Plugin Imports ---
import { MetricsManifest, MetricsHooks } from './plugins/metrics-plugin.js';
import { DocsManifest, DocsHooks } from './plugins/docs-plugin.js';

// ============================
// 1. Plugin Registry Setup
// ============================
const registry = new AfriPluginRegistry({ mode: appConfig.plugins.mode });

// Register plugins
registry.register(MetricsManifest, MetricsHooks);
registry.register(DocsManifest, DocsHooks);

// Execute plugin route registration (docs plugin adds /docs)
await registry.emit('onRouteRegister', { addRoute, router: null });

// Execute config load
await registry.emit('onConfigLoad', { config: appConfig });

// ============================
// 2. Security Middleware Setup
// ============================
const rateLimiter = createRateLimiter({
    windowMs: appConfig.rateLimit.windowMs,
    maxRequests: appConfig.rateLimit.maxRequests,
    excludePaths: appConfig.rateLimit.excludePaths,
});

// ============================
// 3. Server
// ============================
const server = Bun.serve({
    port: appConfig.port,

    async fetch(req) {
        const url = new URL(req.url);
        const method = req.method.toUpperCase();
        const pathname = url.pathname;

        // --- Rate Limiter ---
        const rateResult = rateLimiter(req);
        if (rateResult.response) {return rateResult.response;}

        // --- Plugin onRequest ---
        const requestMeta = {};
        await registry.emit('onRequest', { req, res: null, meta: requestMeta });

        // --- Route Resolution ---
        const match = resolveRoute(method, pathname);

        if (!match) {
            return new Response(JSON.stringify({
                error: { code: 'NOT_FOUND', message: `No route for ${method} ${pathname}` },
            }), {
                status: 404,
                headers: { 'Content-Type': 'application/json', ...rateResult.headers },
            });
        }

        // --- Execute Handler ---
        let response;
        try {
            response = await match.handler(req, match.params);
        } catch (error) {
            // Emit plugin onError
            await registry.emit('onError', { error, source: `route:${pathname}` });
            response = handleError(error);
        }

        // --- Plugin onResponse ---
        await registry.emit('onResponse', { req, res: response, meta: requestMeta });

        // Append rate limit headers to the response
        const finalHeaders = new Headers(response.headers);
        for (const [key, value] of Object.entries(rateResult.headers)) {
            finalHeaders.set(key, value);
        }

        return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: finalHeaders,
        });
    },
});

console.log(`\n🌍 AfriCode Service Registry API`);
console.log(`   Running on http://localhost:${server.port}`);
console.log(`   Mode: ${appConfig.environment}`);
console.log(`   Plugins: ${registry.plugins.size} registered`);
console.log(`   Rate Limit: ${appConfig.rateLimit.maxRequests} req/${appConfig.rateLimit.windowMs / 1000}s`);
console.log('');
