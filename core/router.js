/**
 * FileSystemRouter - Next.js style file-based routing for AfriCode
 *
 * Maps URL paths to files in the pages directory:
 * - / → pages/index.html
 * - /about → pages/about.html
 * - /users/profile → pages/users/profile.html
 * - /users/[id] → pages/users/[id].js (dynamic route)
 * - /api/users → pages/api/users.js (API routes)
 * - /api/[...slug] → pages/api/[...slug].js (catch-all routes)
 */

import { readdirSync, statSync } from 'fs';
import { join, relative, extname } from 'path';

export class FileSystemRouter {
    constructor(pagesDir = './pages') {
        this.pagesDir = pagesDir;
        this.routes = [];        // Ordered routes (dynamic routes last)
        this.apiRoutes = [];     // API routes
        this.routeMap = new Map(); // Static routes for fast lookup
        this.scanRoutes();
    }

    /**
     * Recursively scan the pages directory and build route mappings
     * @private
     */
    scanRoutes() {
        try {
            this._scanDirectory('', this.pagesDir);
            
            // Sort routes: exact matches first, then dynamic, then catch-all
            this.routes.sort((a, b) => {
                const aPriority = this._getRoutePriority(a.pattern);
                const bPriority = this._getRoutePriority(b.pattern);
                return aPriority - bPriority;
            });
            
            this.apiRoutes.sort((a, b) => {
                const aPriority = this._getRoutePriority(a.pattern);
                const bPriority = this._getRoutePriority(b.pattern);
                return aPriority - bPriority;
            });
        } catch (error) {
            console.warn(`[AfriCode Router] Failed to scan pages directory: ${error.message}`);
        }
    }

    /**
     * Recursively scan a directory for route files
     * @private
     */
    _scanDirectory(prefix, dirPath) {
        try {
            const entries = readdirSync(dirPath, { withFileTypes: true });

            for (const entry of entries) {
                // Skip special files/dirs
                if (entry.name.startsWith('.') || entry.name === 'node_modules') {
                    continue;
                }

                const fullPath = join(dirPath, entry.name);
                const routePath = prefix ? `${prefix}/${entry.name}` : `/${entry.name}`;

                if (entry.isDirectory()) {
                    // Recursively scan subdirectories
                    this._scanDirectory(routePath, fullPath);
                } else if (this._isRouteFile(entry.name)) {
                    this._addRoute(routePath, fullPath, entry.name);
                }
            }
        } catch (error) {
            console.warn(`[AfriCode Router] Failed to scan directory ${dirPath}: ${error.message}`);
        }
    }

    /**
     * Check if a file should be treated as a route
     * @private
     */
    _isRouteFile(filename) {
        const validExtensions = ['.js', '.jsx', '.ts', '.tsx', '.html'];
        return validExtensions.some(ext => filename.endsWith(ext)) && 
               filename !== 'package.json';
    }

    /**
     * Add a route from a file
     * @private
     */
    _addRoute(routePath, filePath, filename) {
        // Remove file extension and trailing index
        let pattern = routePath.replace(/\.(js|jsx|ts|tsx|html)$/, '');
        
        // Handle index.js → /
        if (pattern.endsWith('/index')) {
            pattern = pattern.replace(/\/index$/, '') || '/';
        }

        // Separate API routes from page routes
        const isApi = pattern.startsWith('/api');
        
        // Convert file path to route pattern with params
        const route = {
            pattern,
            filePath,
            isApi,
            isDynamic: pattern.includes('['),
            params: this._extractParams(pattern)
        };

        // Add to appropriate collection
        if (isApi) {
            this.apiRoutes.push(route);
        } else {
            this.routes.push(route);
            // Add exact matches to fast lookup map
            if (!route.isDynamic) {
                this.routeMap.set(pattern, route);
            }
        }
    }

    /**
     * Extract parameter names from route pattern
     * /users/[id] → ['id']
     * /posts/[...slug] → ['slug'] (with rest: true)
     * @private
     */
    _extractParams(pattern) {
        const params = {};
        const matches = pattern.match(/\[([^\]]+)\]/g) || [];
        
        matches.forEach((match, index) => {
            const name = match.slice(1, -1); // Remove [ and ]
            if (name.startsWith('...')) {
                params[name.slice(3)] = { rest: true, index };
            } else {
                params[name] = { rest: false, index };
            }
        });
        
        return params;
    }

    /**
     * Get route priority for sorting
     * Lower number = higher priority
     * @private
     */
    _getRoutePriority(pattern) {
        // Exact matches: priority 0
        if (!pattern.includes('[')) {
            return 0;
        }
        
        // Dynamic with rest params (catch-all): priority 2
        if (pattern.includes('[...')) {
            return 2;
        }
        
        // Regular dynamic params: priority 1
        return 1;
    }

    /**
     * Check if a route matches a URL pathname
     * @private
     */
    _matchRoute(route, pathname) {
        if (!route.isDynamic) {
            return route.pattern === pathname ? {} : null;
        }

        const patternParts = route.pattern.split('/').filter(Boolean);
        const pathParts = pathname.split('/').filter(Boolean);

        // Check if catch-all route
        const hasCatchAll = Object.values(route.params).some(p => p.rest);
        
        if (hasCatchAll) {
            // Catch-all must match at least as many segments (minus 1 for the catch-all param)
            if (pathParts.length < patternParts.length - 1) {
                return null;
            }

            // Verify static segments match and capture catch-all
            const params = {};
            
            for (let i = 0; i < patternParts.length; i++) {
                const part = patternParts[i];
                
                if (part.startsWith('[...')) {
                    // Catch-all: capture remaining segments
                    // [... is 4 chars to remove from start, ] is 1 char from end
                    const paramName = part.slice(4, -1); // Remove [... and ]
                    params[paramName] = pathParts.slice(i).join('/');
                    return params;  // IMPORTANT: Return immediately after matching catch-all
                } else if (part !== pathParts[i]) {
                    // Static segment mismatch
                    return null;
                }
            }
            
            return params;
        }
        
        // Not a catch-all route
        if (patternParts.length !== pathParts.length) {
            return null;
        }

        // Regular dynamic route matching (NOT catch-all)
        const params = {};
        for (let i = 0; i < patternParts.length; i++) {
            const part = patternParts[i];
            
            if (part.startsWith('[')) {
                // Dynamic segment
                const paramName = part.slice(1, -1);
                params[paramName] = pathParts[i];
            } else if (part !== pathParts[i]) {
                // Static segment mismatch
                return null;
            }
        }

        return params;
    }

    /**
     * Check which route should be used (prioritize based on specificity)
     * @private
     */
    _findBestMatch(pathname) {
        const exactMatches = [];
        const dynamicMatches = [];
        const catchAllMatches = [];

        // Try all routes
        for (const route of this.routes) {
            const params = this._matchRoute(route, pathname);
            if (params !== null) {
                if (!route.isDynamic) {
                    exactMatches.push({ route, params });
                } else if (Object.values(route.params).some(p => p.rest)) {
                    catchAllMatches.push({ route, params });
                } else {
                    dynamicMatches.push({ route, params });
                }
            }
        }

        // Return best match: exact > dynamic > catch-all
        if (exactMatches.length > 0) return exactMatches[0];
        if (dynamicMatches.length > 0) return dynamicMatches[0];
        if (catchAllMatches.length > 0) return catchAllMatches[0];
        return null;
    }

    /**
     * Check which API route should be used (prioritize based on specificity)
     * @private
     */
    _findBestApiMatch(pathname) {
        const exactMatches = [];
        const dynamicMatches = [];
        const catchAllMatches = [];

        // Try all API routes
        for (const route of this.apiRoutes) {
            const params = this._matchRoute(route, pathname);
            if (params !== null) {
                if (!route.isDynamic) {
                    exactMatches.push({ route, params });
                } else if (Object.values(route.params).some(p => p.rest)) {
                    catchAllMatches.push({ route, params });
                } else {
                    dynamicMatches.push({ route, params });
                }
            }
        }

        // Return best match: exact > dynamic > catch-all
        if (exactMatches.length > 0) return exactMatches[0];
        if (dynamicMatches.length > 0) return dynamicMatches[0];
        if (catchAllMatches.length > 0) return catchAllMatches[0];
        return null;
    }

    /**
     * Resolve a URL path to a file path and extract parameters
     * @param {string} pathname - The URL pathname
     * @returns {object|null} - { filePath, isApi, params, isDynamic } or null
     */
    resolve(pathname) {
        // Normalize pathname
        pathname = pathname.startsWith('/') ? pathname : `/${pathname}`;
        if (pathname.endsWith('/') && pathname !== '/') {
            pathname = pathname.slice(0, -1);
        }

        // Fast path for exact matches
        if (this.routeMap.has(pathname)) {
            const route = this.routeMap.get(pathname);
            return {
                filePath: route.filePath,
                isApi: route.isApi,
                params: {},
                isDynamic: false
            };
        }

        // Check API routes first
        const apiMatch = this._findBestApiMatch(pathname);
        if (apiMatch) {
            return {
                filePath: apiMatch.route.filePath,
                isApi: true,
                params: apiMatch.params,
                isDynamic: apiMatch.route.isDynamic
            };
        }

        // Check page routes
        const pageMatch = this._findBestMatch(pathname);
        if (pageMatch) {
            return {
                filePath: pageMatch.route.filePath,
                isApi: false,
                params: pageMatch.params,
                isDynamic: pageMatch.route.isDynamic
            };
        }

        return null;
    }

    /**
     * Get all registered routes for debugging/manifest
     */
    getRoutes() {
        return {
            pages: this.routes.map(r => ({
                pattern: r.pattern,
                file: r.filePath,
                isDynamic: r.isDynamic
            })),
            apis: this.apiRoutes.map(r => ({
                pattern: r.pattern,
                file: r.filePath,
                isDynamic: r.isDynamic
            }))
        };
    }

    /**
     * Get route manifest for build/analysis
     */
    getManifest() {
        const manifest = {
            timestamp: new Date().toISOString(),
            pages: {},
            apis: {}
        };

        for (const route of this.routes) {
            manifest.pages[route.pattern] = {
                file: relative(this.pagesDir, route.filePath),
                dynamic: route.isDynamic,
                params: route.params
            };
        }

        for (const route of this.apiRoutes) {
            manifest.apis[route.pattern] = {
                file: relative(this.pagesDir, route.filePath),
                dynamic: route.isDynamic,
                params: route.params
            };
        }

        return manifest;
    }
}