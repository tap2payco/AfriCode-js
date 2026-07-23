import { logo, colors } from '../ui.js';
import * as nodePath from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createConnection } from 'node:net';
import { createHMRServer } from '../../hmr.js';

async function isPortAvailable(port) {
    return new Promise((resolve) => {
        const socket = createConnection({ port, host: '127.0.0.1', timeout: 300 }, () => {
            socket.destroy();
            resolve(false);
        });

        socket.on('error', (err) => {
            if (err.code === 'ECONNREFUSED' || err.code === 'EHOSTUNREACH' || err.code === 'ENETUNREACH') {
                resolve(true);
            } else {
                resolve(false);
            }
        });

        socket.on('timeout', () => {
            socket.destroy();
            resolve(true);
        });
    });
}

async function findAvailablePort(startPort, attempts = 10) {
    for (let offset = 0; offset < attempts; offset++) {
        const portToCheck = startPort + offset;
        if (await isPortAvailable(portToCheck)) {
            return portToCheck;
        }
    }
    throw new Error(`No available ports found between ${startPort} and ${startPort + attempts - 1}`);
}

export async function dev() {
    logo();
    console.log(`${colors.green}▶ Starting development server...${colors.reset}\n`);

    const desiredPort = Number(process.env.PORT) || 3000;
    const PORT = await findAvailablePort(desiredPort, 10);
    if (PORT !== desiredPort) {
        console.log(`${colors.gold}⚠ Port ${desiredPort} was unavailable; using ${PORT} instead.${colors.reset}`);
    }
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = nodePath.dirname(__filename);
    const frameworkRoot = nodePath.resolve(__dirname, '../../../');

    // Initialize HMR server
    const hmr = createHMRServer(PORT);
    const clients = new Set();

    const server = Bun.serve({
        port: PORT,
        idleTimeout: 30,
        async fetch(req) {
            const url = new URL(req.url);
            let pathname = url.pathname;

            // 1. API Route Delegation
            if (pathname.startsWith('/api')) {
                const { handleApiRequest } = await import('../../server/router.js');
                const { existsSync } = await import('node:fs');
                const pagesDir = existsSync(nodePath.join(process.cwd(), 'src/pages')) ? 'src/pages' : 'pages';
                const apiRes = await handleApiRequest(req, { pagesDir });
                if (apiRes) {return apiRes;}
            }

            // 2. Root Redirect
            if (pathname === '/') {pathname = '/index';}

            // 3. JS-First Page Rendering
            const pageName = pathname.replace(/^\//, '').replace(/\.html$/, '');
            const cwd = process.cwd();
            const { existsSync } = await import('node:fs');
            const hasSrc = existsSync(nodePath.join(cwd, 'src/pages'));
            const pagesDir = hasSrc ? 'src/pages' : 'pages';
            const jsPagePath = `./${pagesDir}/${pageName}.js`;

            if (await Bun.file(jsPagePath).exists()) {
                const start = performance.now();
                try {
                    const absPath = nodePath.resolve(cwd, pagesDir, `${pageName}.js`);
                    const moduleUrl = pathToFileURL(absPath).href + `?t=${Date.now()}`;
                    const pageModule = await import(moduleUrl);
                    let loaderData = {};
                    if (typeof pageModule.loader === 'function') {
                        loaderData = await pageModule.loader({ request: req, params: {} });
                    }
                    if (typeof pageModule.default === 'function') {
                        let htmlContent = pageModule.default({ data: loaderData });
                        // Inject HMR client
                        htmlContent = injectHMRClient(htmlContent);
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
            if (await Bun.file(`./${pagesDir}${pathname}.html`).exists()) {
                const { renderPage } = await import('../../server/render.js');
                let response = await renderPage(`./${pagesDir}${pathname}.html`);
                let htmlContent = await response.text();
                // Inject HMR client
                htmlContent = injectHMRClient(htmlContent);
                return new Response(htmlContent, { headers: { 'Content-Type': 'text/html' } });
            }

            // 5. Static Assets (project root)
            const file = Bun.file('.' + url.pathname);
            if (await file.exists()) {
                if (pathname.endsWith('.html')) {
                    const { renderPage } = await import('../../server/render.js');
                    let response = await renderPage('.' + pathname);
                    let htmlContent = await response.text();
                    // Inject HMR client
                    htmlContent = injectHMRClient(htmlContent);
                    return new Response(htmlContent, { headers: { 'Content-Type': 'text/html' } });
                }
                const ext = pathname.split('.').pop();
                const types = {
                    html: 'text/html', css: 'text/css', js: 'application/javascript',
                    json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg'
                };
                return new Response(file, { headers: { 'Content-Type': types[ext] || 'application/octet-stream' } });
            }

            // 6. node_modules serving (for bare import resolution via importmap)
            if (pathname.startsWith('/node_modules/')) {
                const nmFile = Bun.file('.' + pathname);
                if (await nmFile.exists()) {
                    const ext = pathname.split('.').pop();
                    const types = {
                        css: 'text/css', js: 'application/javascript', mjs: 'application/javascript',
                        json: 'application/json', svg: 'image/svg+xml', woff: 'font/woff',
                        woff2: 'font/woff2', ttf: 'font/ttf'
                    };
                    return new Response(nmFile, {
                        headers: {
                            'Content-Type': types[ext] || 'application/octet-stream',
                            'Access-Control-Allow-Origin': '*'
                        }
                    });
                }
            }

            // 7. Framework Fallback (for linked projects)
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
        },
        websocket: {
            open(ws) {
                console.log(`${colors.green}[HMR] Client connected${colors.reset}`);
                clients.add(ws);
            },
            message(ws, message) {
                try {
                    const data = JSON.parse(message);
                    if (data.type === 'ping') {
                        ws.send(JSON.stringify({ type: 'pong' }));
                    }
                } catch (e) {
                    // Invalid message, ignore
                }
            },
            close(ws) {
                clients.delete(ws);
                console.log(`${colors.gold}[HMR] Client disconnected${colors.reset}`);
            }
        }
    });

    // Helper function to inject HMR client into HTML
    function injectHMRClient(htmlContent) {
        if (typeof htmlContent !== 'string') {
            return htmlContent;
        }

        const hmrScript = `<script>
    (async function() {
        let ws = null;
        let reconnecting = false;
        
        function connect() {
            if (reconnecting) return;
            if (ws && ws.readyState === WebSocket.OPEN) return;
            
            ws = new WebSocket('ws://' + location.hostname + ':' + location.port);
            ws.onopen = () => {
                console.log('%c[HMR] Connected', 'color: green; font-weight: bold;');
                reconnecting = false;
            };
            ws.onmessage = (e) => {
                try {
                    const msg = JSON.parse(e.data);
                    if (msg.type === 'update') {
                        console.log('%c[HMR] Reloading...', 'color: #4CAF50; font-weight: bold;');
                        setTimeout(() => location.reload(), 100);
                    }
                } catch (err) {}
            };
            ws.onclose = () => {
                console.log('%c[HMR] Disconnected', 'color: orange;');
                if (!reconnecting) {
                    reconnecting = true;
                    setTimeout(connect, 1000);
                }
            };
        }
        
        connect();
    })();
</script>`;

        // Inject before closing </body> tag if it exists, otherwise at the end
        if (htmlContent.includes('</body>')) {
            return htmlContent.replace('</body>', hmrScript + '</body>');
        } else if (htmlContent.includes('</html>')) {
            return htmlContent.replace('</html>', hmrScript + '</html>');
        } else {
            return htmlContent + hmrScript;
        }
    }

    // File watching for HMR
    async function watchFiles() {
        const { watch } = await import('node:fs');
        const ignoreDirs = new Set(['node_modules', '.git', 'dist', '.bun', 'build']);

        function watchDir(dir) {
            try {
                const watcher = watch(dir, { recursive: true }, (eventType, filename) => {
                    if (!filename) return;
                    
                    const dirName = filename.split(nodePath.sep)[0];
                    if (ignoreDirs.has(dirName) || filename.includes('node_modules')) return;
                    
                    const validExts = ['.js', '.jsx', '.ts', '.tsx', '.css', '.html'];
                    if (!validExts.some(ext => filename.endsWith(ext))) return;

                    console.log(`${colors.blue}[HMR] File changed: ${filename}${colors.reset}`);
                    
                    // Broadcast to all clients
                    const message = JSON.stringify({
                        type: 'update',
                        file: filename,
                        timestamp: Date.now()
                    });
                    
                    for (const client of clients) {
                        try {
                            client.send(message);
                        } catch (err) {}
                    }
                });
            } catch (err) {
                console.error('[HMR] Watch error:', err);
            }
        }

        watchDir(process.cwd());
    }

    // Start file watching
    watchFiles();

    console.log(`${colors.green}✓ Server running at ${colors.blue}http://localhost:${server.port}${colors.reset}`);
    console.log(`${colors.green}✓ HMR enabled - Changes will reload automatically${colors.reset}`);
    console.log(`${colors.gold}  Press Ctrl+C to stop${colors.reset}\n`);
}
