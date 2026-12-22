import { logo, colors } from '../ui.js';
import * as nodePath from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createConnection } from 'node:net';
import { HMRServer } from '../../hmr.js';
import { contentTypeFor, isServableStaticPath, resolveWithin } from '../../server/static-guard.js';

/** Framework directories a linked project may load in the browser. */
const FRAMEWORK_PUBLIC_DIRS = ['/core/', '/components/', '/styles/', '/dist/'];

async function isPortAvailable(port) {
  return new Promise((resolve) => {
    const socket = createConnection({ port, host: '127.0.0.1', timeout: 300 }, () => {
      socket.destroy();
      resolve(false);
    });

    socket.on('error', (err) => {
      if (
        err.code === 'ECONNREFUSED' ||
        err.code === 'EHOSTUNREACH' ||
        err.code === 'ENETUNREACH'
      ) {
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
    console.log(
      `${colors.gold}⚠ Port ${desiredPort} was unavailable; using ${PORT} instead.${colors.reset}`
    );
  }
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = nodePath.dirname(__filename);
  const frameworkRoot = nodePath.resolve(__dirname, '../../../');

  // Initialize HMR server (handles file watching + client broadcasting)
  const hmr = new HMRServer(0); // port 0 = no standalone binding
  const clients = new Set();

  // Loopback only by default: the dev server is not hardened for a network.
  // Set HOST=0.0.0.0 to test from another device on a trusted network.
  const HOST = process.env.HOST || '127.0.0.1';

  const server = Bun.serve({
    port: PORT,
    hostname: HOST,
    idleTimeout: 30,
    async fetch(req) {
      if (req.headers.get('upgrade')?.toLowerCase() === 'websocket') {
        if (server.upgrade(req)) {
          return;
        }
        return new Response('WebSocket upgrade failed', { status: 426 });
      }

      const url = new URL(req.url);
      const pathname = url.pathname;

      // 1. API Route Delegation
      if (pathname.startsWith('/api')) {
        const { handleApiRequest } = await import('../../server/router.js');
        const apiRes = await handleApiRequest(req, {
          projectRoot: process.cwd(),
          reloadRoutes: true,
        });
        if (apiRes) {
          return apiRes;
        }
      }

      // 2. JS-First Page Rendering
      const pageName =
        pathname === '/' ? 'index' : pathname.replace(/^\//, '').replace(/\.html$/, '');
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
            console.log(
              `${colors.blue}  ⚡ Rendered ${pageName} in ${(end - start).toFixed(2)}ms${colors.reset}`
            );
            return new Response(htmlContent, { headers: { 'Content-Type': 'text/html' } });
          }
        } catch (err) {
          console.error(`Error rendering page ${pageName}:`, err);
          return new Response(`Error rendering page: ${err.message}`, { status: 500 });
        }
      }

      // 3. Fallback to Static HTML
      if (pathname === '/' || pathname === '/index') {
        const rootIndexCandidates = [
          './index.html',
          './src/pages/index.html',
          './pages/index.html',
        ];
        for (const candidate of rootIndexCandidates) {
          if (await Bun.file(candidate).exists()) {
            const { renderPage } = await import('../../server/render.js');
            const response = await renderPage(candidate);
            let htmlContent = await response.text();
            htmlContent = injectHMRClient(htmlContent);
            return new Response(htmlContent, { headers: { 'Content-Type': 'text/html' } });
          }
        }
      }

      if (await Bun.file(`./${pagesDir}${pathname}.html`).exists()) {
        const { renderPage } = await import('../../server/render.js');
        const response = await renderPage(`./${pagesDir}${pathname}.html`);
        let htmlContent = await response.text();
        // Inject HMR client
        htmlContent = injectHMRClient(htmlContent);
        return new Response(htmlContent, { headers: { 'Content-Type': 'text/html' } });
      }

      // 5. Static Assets (project root, then src/ for scaffolded layouts)
      //
      // Scaffolded projects keep assets under src/ (src/styles/main.css)
      // but reference them by their public path (/styles/main.css), the
      // same way pages resolve via the hasSrc convention above. Without
      // this fallback every scaffolded app 404s its own stylesheet and
      // renders unstyled.
      //
      // The project root also holds .env, databases and server code, so only
      // asset paths that pass isServableStaticPath are read from disk.
      if (isServableStaticPath(pathname)) {
        const rootPath = resolveWithin(cwd, pathname);
        let file = rootPath && Bun.file(rootPath);
        if (!(file && (await file.exists())) && hasSrc) {
          const srcPath = resolveWithin(nodePath.join(cwd, 'src'), pathname);
          const srcCandidate = srcPath && Bun.file(srcPath);
          if (srcCandidate && (await srcCandidate.exists())) {
            file = srcCandidate;
          }
        }
        if (file && (await file.exists())) {
          if (pathname.endsWith('.html')) {
            const { renderPage } = await import('../../server/render.js');
            const response = await renderPage(file.name);
            let htmlContent = await response.text();
            // Inject HMR client
            htmlContent = injectHMRClient(htmlContent);
            return new Response(htmlContent, { headers: { 'Content-Type': 'text/html' } });
          }
          return new Response(file, { headers: { 'Content-Type': contentTypeFor(pathname) } });
        }
      }

      // 6. node_modules serving (for bare import resolution via importmap)
      if (pathname.startsWith('/node_modules/')) {
        const rest = pathname.slice('/node_modules'.length);
        const nmPath = isServableStaticPath(rest)
          ? resolveWithin(nodePath.join(cwd, 'node_modules'), rest)
          : null;
        const nmFile = nmPath && Bun.file(nmPath);
        if (nmFile && (await nmFile.exists())) {
          return new Response(nmFile, {
            headers: {
              'Content-Type': contentTypeFor(pathname),
              'Access-Control-Allow-Origin': '*',
            },
          });
        }
      }

      // 7. Framework Fallback (for linked projects): browser code only
      if (FRAMEWORK_PUBLIC_DIRS.some((dir) => pathname.startsWith(dir))) {
        const frameworkPath = isServableStaticPath(pathname)
          ? resolveWithin(frameworkRoot, pathname)
          : null;
        const frameworkFile = frameworkPath && Bun.file(frameworkPath);
        if (frameworkFile && (await frameworkFile.exists())) {
          return new Response(frameworkFile, {
            headers: { 'Content-Type': contentTypeFor(pathname) },
          });
        }
      }

      return new Response('404 Not Found', { status: 404 });
    },
    websocket: {
      open(ws) {
        console.log(`${colors.green}[HMR] Client connected${colors.reset}`);
        clients.add(ws);
        hmr.clients.add(ws);
      },
      message(ws, message) {
        try {
          const data = JSON.parse(message);
          if (data.type === 'ping') {
            ws.send(JSON.stringify({ type: 'pong' }));
          }
        } catch {
          // Invalid message, ignore
        }
      },
      close(ws) {
        clients.delete(ws);
        hmr.clients.delete(ws);
        console.log(`${colors.gold}[HMR] Client disconnected${colors.reset}`);
      },
    },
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

  // Start HMR file watching (delegated to HMRServer)
  hmr.watchDirectory(process.cwd());
  console.log(`${colors.blue}[HMR] Watching for file changes...${colors.reset}`);

  console.log(
    `${colors.green}✓ Server running at ${colors.blue}http://localhost:${server.port}${colors.reset}`
  );
  if (HOST !== '127.0.0.1' && HOST !== 'localhost' && HOST !== '::1') {
    console.log(
      `${colors.gold}⚠ Listening on ${HOST}: other devices on this network can reach the dev server.${colors.reset}`
    );
  }
  console.log(`${colors.green}✓ HMR enabled - Changes will reload automatically${colors.reset}`);
  console.log(`${colors.gold}  Press Ctrl+C to stop${colors.reset}\n`);
}
