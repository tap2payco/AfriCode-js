import { logo, colors } from '../ui.js';
import * as nodePath from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export async function dev() {
    logo();
    console.log(`${colors.green}▶ Starting development server...${colors.reset}\n`);

    const PORT = process.env.PORT || 3000;
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = nodePath.dirname(__filename);
    const frameworkRoot = nodePath.resolve(__dirname, '../../../');

    const server = Bun.serve({
        port: PORT,
        idleTimeout: 30,
        async fetch(req) {
            const url = new URL(req.url);
            let pathname = url.pathname;

            // 1. API Route Delegation
            if (pathname.startsWith('/api/')) {
                const { handleApiRequest } = await import('../../server/router.js');
                const apiRes = await handleApiRequest(req);
                if (apiRes) {return apiRes;}
            }

            // 2. Root Redirect
            if (pathname === '/') {pathname = '/index';}

            // 3. JS-First Page Rendering
            const pageName = pathname.replace(/^\//, '').replace(/\.html$/, '');
            const jsPagePath = `./pages/${pageName}.js`;

            if (await Bun.file(jsPagePath).exists()) {
                const start = performance.now();
                try {
                    const absPath = nodePath.resolve(process.cwd(), 'pages', `${pageName}.js`);
                    const moduleUrl = pathToFileURL(absPath).href + `?t=${Date.now()}`;
                    const pageModule = await import(moduleUrl);
                    let loaderData = {};
                    if (typeof pageModule.loader === 'function') {
                        loaderData = await pageModule.loader({ request: req, params: {} });
                    }
                    if (typeof pageModule.default === 'function') {
                        const htmlContent = pageModule.default({ data: loaderData });
                        const end = performance.now();
                        console.log(`${colors.blue}  ⚡ Rendered ${pageName} in ${(end - start).toFixed(2)}ms${colors.reset}`);
                        return new Response(htmlContent, { headers: { 'Content-Type': 'text/html' } });
                    }
                } catch (err) {
                    console.error(`Error rendering page ${pageName}:`, err);
                    return new Response(`Error rendering page: ${err.message}`, { status: 500 });
                }
            }

            // 4. Fallback to Static HTML
            if (await Bun.file(`./pages${pathname}.html`).exists()) {
                const { renderPage } = await import('../../server/render.js');
                return await renderPage(`./pages${pathname}.html`);
            }

            // 5. Static Assets
            const file = Bun.file('.' + url.pathname);
            if (await file.exists()) {
                if (pathname.endsWith('.html')) {
                    const { renderPage } = await import('../../server/render.js');
                    return await renderPage('.' + pathname);
                }
                const ext = pathname.split('.').pop();
                const types = {
                    html: 'text/html', css: 'text/css', js: 'application/javascript',
                    json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg'
                };
                return new Response(file, { headers: { 'Content-Type': types[ext] || 'application/octet-stream' } });
            }

            // 6. Framework Fallback (for linked projects)
            const frameworkFile = Bun.file(nodePath.join(frameworkRoot, url.pathname));
            if (await frameworkFile.exists()) {
                const ext = pathname.split('.').pop();
                const types = {
                    css: 'text/css', js: 'application/javascript',
                    svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg'
                };
                return new Response(frameworkFile, { headers: { 'Content-Type': types[ext] || 'application/octet-stream' } });
            }

            return new Response('404 Not Found', { status: 404 });
        }
    });

    console.log(`${colors.green}✓ Server running at ${colors.blue}http://localhost:${server.port}${colors.reset}`);
    console.log(`${colors.gold}  Press Ctrl+C to stop${colors.reset}\n`);
}
