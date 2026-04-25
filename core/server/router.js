/**
 * AfriCode Server-Side Router
 * 
 * Handles dynamic API routing by mapping URLs to the file system.
 * Edge-Ready: Uses strictly standard Request/Response objects.
 */

const fs = require('fs');
const path = require('path');

// Cache routes in memory for performance
const routeCache = new Map();

/**
 * Discovers API routes in the /pages/api directory
 * Note: In a pure Edge environment (Cloudflare), this would be replaced
 * by a build-time manifest injection.
 */
async function loadRoutes() {
    const apiDir = path.join(process.cwd(), 'pages', 'api');

    if (!fs.existsSync(apiDir)) {return;}

    const files = fs.readdirSync(apiDir);

    for (const file of files) {
        if (file.endsWith('.js')) {
            const routeName = '/api/' + file.replace('.js', '');
            const modulePath = path.join(apiDir, file);
            routeCache.set(routeName, modulePath);
            console.log(`✓ Registered Route: ${routeName}`);
        }
    }
}

/**
 * HTTP Method Handler
 * @param {object} module - The imported API module
 * @param {Request} req - The incoming request
 * @returns {Promise<Response>}
 */
async function executeHandler(module, req) {
    const method = req.method.toUpperCase();

    if (module[method]) {
        return await module[method](req);
    } else if (module.default) {
        return await module.default(req);
    }

    return new Response('Method Not Allowed', { status: 405 });
}

/**
 * Router Handler
 * @param {Request} req
 * @returns {Promise<Response|null>}
 */
export async function handleApiRequest(req) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    // 0. Handle built-in auth endpoints
    if (pathname.startsWith('/api/auth/')) {
        try {
            const { handleAuthRequest } = await import('./auth-endpoints.js');
            const authResponse = await handleAuthRequest(req, pathname);
            if (authResponse) {
                return authResponse;
            }
        } catch (err) {
            console.error(`Auth endpoint error at ${pathname}:`, err);
            return new Response(JSON.stringify({ error: err.message }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    }

    // Load routes lazily
    if (routeCache.size === 0) {
        await loadRoutes();
    }

    // 1. Exact Match
    let modulePath = routeCache.get(pathname);

    // 2. Dynamic Match (Basic implementation)
    // If no exact match, look for dynamic routes [id].js? 
    if (!modulePath) {
        for (const [route, path] of routeCache.entries()) {
            if (route.includes('[') && matchDynamicRoute(route, pathname)) {
                modulePath = path;
                // We would inject params into request here
                break;
            }
        }
    }

    if (modulePath) {
        try {
            // Import the module
            const module = await import(modulePath);
            return await executeHandler(module, req);
        } catch (err) {
            console.error(`Status 500 at ${pathname}:`, err);
            return new Response(JSON.stringify({ error: err.message }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    }

    return null; // Not captured -> 404 handled by server.js
}

function matchDynamicRoute(routePattern, actualPath) {
    // Placeholder logic for future expansion
    return false;
}
