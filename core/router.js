/**
 * FileSystemRouter - Next.js style file-based routing for AfriCode
 *
 * Maps URL paths to files in the pages directory:
 * - / → pages/index.html
 * - /about → pages/about.html
 * - /users/profile → pages/users/profile.html
 * - /api/users → pages/api/users.js (API routes)
 */

export class FileSystemRouter {
    constructor(pagesDir = './pages') {
        this.pagesDir = pagesDir;
        this.routes = new Map();
        this.apiRoutes = new Map();
        this.scanRoutes();
    }

    /**
     * Scan the pages directory and build route mappings
     */
    scanRoutes() {
        // For now, we'll define routes statically based on known files
        // In a full implementation, this would recursively scan the directory

        // Page routes (HTML files or JS files)
        const pageRoutes = {
            '/': 'index.js',  // JS page component
            '/africanity': 'africanity.html',
            '/animations': 'animations.html',
            '/components': 'components.html',
            '/components-v2': 'components_v2.html',
            '/cultures': 'cultures.html',
            '/docs': 'docs.html',
            '/elements': 'elements.html',
            '/login': 'login.html',
            '/patterns': 'patterns.html',
            '/showcase': 'showcase.html',
            '/v2-test': 'v2-test.html'
        };

        // API routes (JS files in api/ directory)
        const apiRoutes = {
            '/api/status': 'api/status.js',
            '/api/auth': 'api/auth.js',
            '/api/user': 'api/user.js'
        };

        this.routes = new Map(Object.entries(pageRoutes));
        this.apiRoutes = new Map(Object.entries(apiRoutes));
    }

    /**
     * Resolve a URL path to a file path
     * @param {string} pathname - The URL pathname
     * @returns {object} - { filePath, isApi, params }
     */
    resolve(pathname) {
        // Check for API routes first
        if (this.apiRoutes.has(pathname)) {
            return {
                filePath: `${this.pagesDir}/${this.apiRoutes.get(pathname)}`,
                isApi: true,
                params: {}
            };
        }

        // Check for exact page route matches
        if (this.routes.has(pathname)) {
            return {
                filePath: `${this.pagesDir}/${this.routes.get(pathname)}`,
                isApi: false,
                params: {}
            };
        }

        // Handle dynamic routes (future enhancement)
        // For now, return null if no match
        return null;
    }

    /**
     * Get all registered routes for debugging
     */
    getRoutes() {
        return {
            pages: Object.fromEntries(this.routes),
            apis: Object.fromEntries(this.apiRoutes)
        };
    }
}