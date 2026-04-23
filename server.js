/**
 * AfriCode Development Server
 *
 * Unified Bun server with file-based routing, SSR, and API handling
 */

import { FileSystemRouter } from './core/router.js';

const router = new FileSystemRouter('./pages');

const server = Bun.serve({
    port: 3000,

    async fetch(request) {
        const url = new URL(request.url);
        const pathname = url.pathname;

        try {
            // Resolve the route using file-system routing
            const route = router.resolve(pathname);

            if (route) {
                if (route.isApi) {
                    // Handle API routes
                    const apiModule = await import(route.filePath);

                    // Check for default export first
                    if (apiModule.default && typeof apiModule.default === 'function') {
                        return await apiModule.default(request);
                    }

                    // Check for HTTP method exports
                    const method = request.method.toUpperCase();
                    if (apiModule[method] && typeof apiModule[method] === 'function') {
                        return await apiModule[method](request);
                    }

                    return new Response(JSON.stringify({ error: 'API handler not found' }), {
                        status: 404,
                        headers: { 'Content-Type': 'application/json' }
                    });
                } else {
                    // Handle page routes
                    if (route.filePath.endsWith('.js')) {
                        // JS page component - import and render
                        const pageModule = await import(route.filePath);
                        if (pageModule.default && typeof pageModule.default === 'function') {
                            const html = pageModule.default();
                            return new Response(html, {
                                headers: { 'Content-Type': 'text/html' }
                            });
                        }
                    } else {
                        // HTML page with SSR
                        const { renderPage } = await import('./core/server/render.js');
                        return await renderPage(route.filePath);
                    }
                }
            }

            // Handle static assets
            if (pathname.startsWith('/styles/') || pathname.startsWith('/core/') || pathname.startsWith('/components/')) {
                const file = Bun.file('.' + pathname);
                if (await file.exists()) {
                    const contentType = pathname.endsWith('.css') ? 'text/css' :
                        pathname.endsWith('.js') ? 'application/javascript' :
                            'application/octet-stream';
                    return new Response(file, {
                        headers: { 'Content-Type': contentType }
                    });
                }
            }

            // 404 fallback
            return new Response('Not Found', { status: 404 });

        } catch (error) {
            console.error('Server error:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    }
});

console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🌍 AfriCode Development Server                             ║
║                                                              ║
║   Running at: http://localhost:${server.port}                       ║
║                                                              ║
║   "Umoja ni nguvu" - Unity is strength                       ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
`);
