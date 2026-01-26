/**
 * AfriCode Development Server
 * 
 * Unified Bun server handling both static files and API routes
 * with hot reloading for rapid development
 */

const server = Bun.serve({
    port: 3000,

    async fetch(request) {
        const url = new URL(request.url);
        let path = url.pathname;

        // API routes
        if (path.startsWith('/api/')) {
            const { handleApiRequest } = await import('./core/server/router.js');
            const apiResponse = await handleApiRequest(request);

            if (apiResponse) return apiResponse;

            // If API route not found
            return new Response(JSON.stringify({ error: 'Endpoint not found' }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Static file serving
        try {
            // Default to index.html for root
            if (path === '/') {
                path = '/pages/index.html';
            } else if (path === '/styles/africanity.css' || path === '/styles/typography.css') {
                // Serve CSS
                const file = Bun.file('.' + path);
                return new Response(file, {
                    headers: { 'Content-Type': 'text/css' }
                });
            } else if (path.startsWith('/core/') || path.startsWith('/components/')) {
                // Serve JS modules (core and components)
                const file = Bun.file('.' + path);
                return new Response(file, {
                    headers: { 'Content-Type': 'application/javascript' }
                });
            } else if (!path.includes('.')) {
                // Handle page routes (file-system routing)
                path = `/pages${path}.html`;
            }

            const file = Bun.file('.' + path);

            if (await file.exists()) {
                // Feature: SSR for HTML pages
                if (path.endsWith('.html')) {
                    const { renderPage } = await import('./core/server/render.js');
                    return await renderPage('.' + path);
                }

                const contentType = path.endsWith('.css') ? 'text/css' :
                    path.endsWith('.js') ? 'application/javascript' :
                        'application/octet-stream';

                return new Response(file, {
                    headers: { 'Content-Type': contentType }
                });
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
