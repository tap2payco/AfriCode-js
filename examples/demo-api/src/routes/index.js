/**
 * Demo API — Route Index
 * Maps URL patterns to handler functions.
 * Supports exact match and basic parameter extraction.
 */
import * as authRoutes from './auth.routes.js';
import * as usersRoutes from './users.routes.js';
import * as projectsRoutes from './projects.routes.js';
import * as auditRoutes from './audit.routes.js';

// Static route map: [method, path] → handler
const staticRoutes = new Map();
// Dynamic routes with parameter placeholders
const dynamicRoutes = [];
// Plugin-injected routes
const pluginRoutes = new Map();

function register(method, path, handler) {
    staticRoutes.set(`${method}:${path}`, handler);
}

function registerDynamic(method, pattern, handler) {
    // Convert /users/:id to a regex
    const paramNames = [];
    const regexStr = pattern.replace(/:([a-zA-Z_]+)/g, (_, name) => {
        paramNames.push(name);
        return '([^/]+)';
    });
    dynamicRoutes.push({
        method,
        regex: new RegExp(`^${regexStr}$`),
        paramNames,
        handler,
    });
}

// --- Auth ---
register('POST', '/auth/login', authRoutes.login);
register('POST', '/auth/register', authRoutes.register);

// --- Users ---
register('GET', '/users', usersRoutes.list);
registerDynamic('GET', '/users/:id', usersRoutes.getById);

// --- Projects ---
register('POST', '/projects', projectsRoutes.create);
register('GET', '/projects', projectsRoutes.list);

// --- Audit ---
register('GET', '/audit/logs', auditRoutes.logs);

// --- Health ---
register('GET', '/health', () => new Response(JSON.stringify({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
}), { headers: { 'Content-Type': 'application/json' } }));

/**
 * Allows plugins to register routes dynamically via onRouteRegister.
 */
export function addRoute(path, handler) {
    pluginRoutes.set(`GET:${path}`, handler);
}

/**
 * Resolve a request to a handler.
 * Returns { handler, params } or null.
 */
export function resolveRoute(method, pathname) {
    // 1. Plugin routes first (they can override, but core commands are protected at CLI level)
    const pluginKey = `${method}:${pathname}`;
    if (pluginRoutes.has(pluginKey)) {
        return { handler: pluginRoutes.get(pluginKey), params: {} };
    }

    // 2. Static exact match
    const staticKey = `${method}:${pathname}`;
    if (staticRoutes.has(staticKey)) {
        return { handler: staticRoutes.get(staticKey), params: {} };
    }

    // 3. Dynamic parameter match
    for (const route of dynamicRoutes) {
        if (route.method !== method) {continue;}
        const match = pathname.match(route.regex);
        if (match) {
            const params = {};
            route.paramNames.forEach((name, i) => { params[name] = match[i + 1]; });
            return { handler: route.handler, params };
        }
    }

    return null;
}
