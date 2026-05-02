/**
 * File-Based Router for Bun Runtime
 * Automatic mapping of /pages directory to URLs
 * Supports dynamic routes, nested layouts, and API routes
 */

import { readdirSync, statSync } from 'fs';
import { join, extname, dirname, relative } from 'path';
import { fileURLToPath } from 'url';

export class FileBasedRouter {
    constructor(options = {}) {
        this.options = {
            pagesDir: options.pagesDir || 'pages',
            apiDir: options.apiDir || 'pages/api',
            layoutsDir: options.layoutsDir || 'layouts',
            middlewareDir: options.middlewareDir || 'middleware',
            ...options
        };

        this.routes = new Map();
        this.apiRoutes = new Map();
        this.layouts = new Map();
        this.middleware = new Map();

        this._scanRoutes();
    }

    /**
     * Scan pages directory and build route mappings
     */
    _scanRoutes() {
        const pagesPath = join(process.cwd(), this.options.pagesDir);

        try {
            this._scanDirectory(pagesPath, '');
        } catch (error) {
            console.warn('[Router] Pages directory not found:', pagesPath);
        }
    }

    /**
     * Recursively scan directory for route files
     */
    _scanDirectory(dirPath, routePrefix) {
        const items = readdirSync(dirPath);

        for (const item of items) {
            const itemPath = join(dirPath, item);
            const stat = statSync(itemPath);

            if (stat.isDirectory()) {
                // Handle nested directories
                const subRoute = routePrefix + '/' + item;
                this._scanDirectory(itemPath, subRoute);
            } else if (stat.isFile()) {
                // Handle route files
                this._processRouteFile(itemPath, item, routePrefix);
            }
        }
    }

    /**
     * Process individual route file
     */
    _processRouteFile(filePath, filename, routePrefix) {
        const ext = extname(filename);
        const name = filename.replace(ext, '');

        // Skip non-route files
        if (!['.js', '.ts', '.mjs'].includes(ext)) return;

        // Handle API routes
        if (filePath.includes('/api/') || routePrefix.includes('/api')) {
            this._addApiRoute(filePath, filename, routePrefix);
            return;
        }

        // Handle page routes
        this._addPageRoute(filePath, filename, routePrefix);
    }

    /**
     * Add API route mapping
     */
    _addApiRoute(filePath, filename, routePrefix) {
        let routePath = routePrefix + '/' + filename.replace(/\.(js|ts|mjs)$/, '');

        // Handle dynamic routes
        routePath = routePath.replace(/\[([^\]]+)\]/g, ':$1');

        // Handle catch-all routes
        routePath = routePath.replace(/\[\.\.\.([^\]]+)\]/g, '*$1');

        this.apiRoutes.set(routePath, {
            filePath,
            handler: null, // Lazy load
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
        });

        console.log(`[Router] API Route: ${routePath} -> ${relative(process.cwd(), filePath)}`);
    }

    /**
     * Add page route mapping
     */
    _addPageRoute(filePath, filename, routePrefix) {
        let routePath = routePrefix;

        // Handle index files
        if (filename === 'index.js' || filename === 'index.ts' || filename === 'index.mjs') {
            // Keep routePrefix as is
        } else {
            routePath += '/' + filename.replace(/\.(js|ts|mjs)$/, '');
        }

        // Handle dynamic routes
        routePath = routePath.replace(/\[([^\]]+)\]/g, ':$1');

        // Handle catch-all routes
        routePath = routePath.replace(/\[\.\.\.([^\]]+)\]/g, '*$1');

        // Ensure root route
        if (routePath === '') routePath = '/';

        this.routes.set(routePath, {
            filePath,
            component: null, // Lazy load
            layout: this._findLayoutForRoute(routePath)
        });

        console.log(`[Router] Page Route: ${routePath} -> ${relative(process.cwd(), filePath)}`);
    }

    /**
     * Find appropriate layout for route
     */
    _findLayoutForRoute(routePath) {
        // Check for nested layouts
        const segments = routePath.split('/').filter(Boolean);
        let layoutPath = null;

        // Walk up the route hierarchy
        for (let i = segments.length; i >= 0; i--) {
            const testPath = '/' + segments.slice(0, i).join('/');
            const layoutFile = join(process.cwd(), this.options.layoutsDir, testPath, 'layout.js');

            try {
                statSync(layoutFile);
                layoutPath = layoutFile;
                break;
            } catch {
                // Continue searching
            }
        }

        // Fallback to root layout
        if (!layoutPath) {
            const rootLayout = join(process.cwd(), this.options.layoutsDir, 'layout.js');
            try {
                statSync(rootLayout);
                layoutPath = rootLayout;
            } catch {
                // No layout found
            }
        }

        return layoutPath;
    }

    /**
     * Match incoming request to route
     */
    matchRoute(pathname, method = 'GET') {
        // Check API routes first
        for (const [routePath, route] of this.apiRoutes) {
            const params = this._matchRoutePattern(routePath, pathname);
            if (params && route.methods.includes(method)) {
                return {
                    type: 'api',
                    route: routePath,
                    filePath: route.filePath,
                    params,
                    handler: route.handler
                };
            }
        }

        // Check page routes
        for (const [routePath, route] of this.routes) {
            const params = this._matchRoutePattern(routePath, pathname);
            if (params) {
                return {
                    type: 'page',
                    route: routePath,
                    filePath: route.filePath,
                    params,
                    component: route.component,
                    layout: route.layout
                };
            }
        }

        return null;
    }

    /**
     * Match route pattern with pathname
     */
    _matchRoutePattern(pattern, pathname) {
        const patternParts = pattern.split('/').filter(Boolean);
        const pathParts = pathname.split('/').filter(Boolean);

        if (pattern === '/' && pathname === '/') {
            return {};
        }

        if (patternParts.length !== pathParts.length && !pattern.includes('*')) {
            return null;
        }

        const params = {};

        for (let i = 0; i < patternParts.length; i++) {
            const patternPart = patternParts[i];
            const pathPart = pathParts[i];

            if (patternPart.startsWith(':')) {
                // Dynamic parameter
                const paramName = patternPart.slice(1);
                params[paramName] = pathPart;
            } else if (patternPart.startsWith('*')) {
                // Catch-all parameter
                const paramName = patternPart.slice(1);
                params[paramName] = pathParts.slice(i).join('/');
                return params; // Catch-all consumes rest
            } else if (patternPart !== pathPart) {
                return null;
            }
        }

        return params;
    }

    /**
     * Load route handler/component lazily
     */
    async loadRoute(routeMatch) {
        if (routeMatch.type === 'api') {
            if (!routeMatch.handler) {
                const module = await import(routeMatch.filePath);
                routeMatch.handler = module.default || module;
                this.apiRoutes.get(routeMatch.route).handler = routeMatch.handler;
            }
            return routeMatch.handler;
        } else {
            if (!routeMatch.component) {
                const module = await import(routeMatch.filePath);
                routeMatch.component = module.default || module;
                this.routes.get(routeMatch.route).component = routeMatch.component;
            }
            return routeMatch.component;
        }
    }

    /**
     * Get all registered routes
     */
    getRoutes() {
        return {
            pages: Array.from(this.routes.keys()),
            apis: Array.from(this.apiRoutes.keys())
        };
    }

    /**
     * Clear route cache (for hot reloading)
     */
    clearCache() {
        for (const route of this.apiRoutes.values()) {
            route.handler = null;
        }
        for (const route of this.routes.values()) {
            route.component = null;
        }
        console.log('[Router] Route cache cleared');
    }
}

export default FileBasedRouter;