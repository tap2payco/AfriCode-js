/**
 * AfriCode Server-Side Router
 * 
 * Handles dynamic API routing by mapping URLs to the file system.
 * Supports: GET, POST, PUT, DELETE
 */

const fs = require('fs');
const path = require('path');

// Cache routes in memory for performance
const routeCache = new Map();

/**
 * Discovers API routes in the /pages/api directory
 */
async function loadRoutes() {
    const apiDir = path.join(process.cwd(), 'pages', 'api');

    if (!fs.existsSync(apiDir)) return;

    // Recursive scanner could go here, for now flat structure + 1 level depth
    // TODO: Make recursive for robust nested routing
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
 * Router Handler
 * @param {Request} req
 * @returns {Response}
 */
export async function handleApiRequest(req) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    // Load routes lazily or on startup (we do lazy here for dev speed, move to startup for prod)
    if (routeCache.size === 0) {
        await loadRoutes();
    }

    // Exact match
    let modulePath = routeCache.get(pathname);

    // Dynamic routes (basic implementation: /api/users/[id].js -> future work)

    if (modulePath) {
        try {
            // Import the module fresh every time in dev to allow hot reload logic
            // In production, we would want to cache the module import
            const module = await import(modulePath);

            // Check for method handler (e.g., export function GET(req) {})
            const method = req.method.toUpperCase();

            if (module[method]) {
                return await module[method](req);
            } else if (module.default) {
                // Fallback to default export handling everything
                return await module.default(req);
            } else {
                return new Response('Method Not Allowed', { status: 405 });
            }

        } catch (err) {
            console.error(`API Error at ${pathname}:`, err);
            return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    }

    return null; // Not an API route
}
