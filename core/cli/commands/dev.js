import { logo, colors } from '../ui.js';
import { createConnection } from 'node:net';
import { HMRServer } from '../../hmr.js';
import { BunHTTPServer } from '../../bun-runtime.js';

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
  // Initialize HMR server (handles file watching + client broadcasting)
  const hmr = new HMRServer(0); // port 0 = no standalone binding
  const clients = new Set();

  // Loopback only by default: the dev server is not hardened for a network.
  // Set HOST=0.0.0.0 to test from another device on a trusted network.
  const HOST = process.env.HOST || '127.0.0.1';

  // Pages, API routes, middleware and assets go through the same pipeline as
  // `africode start`, so a route behaves the same in development and production.
  const app = new BunHTTPServer({
    projectRoot: process.cwd(),
    dev: true,
    port: PORT,
    hostname: HOST,
  });
  await app.loadProjectConfig();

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

      const response = await app.fetch(req, server);
      if (!response.headers.get('content-type')?.startsWith('text/html')) {
        return response;
      }
      const html = injectHMRClient(await response.text());
      const headers = new Headers(response.headers);
      headers.delete('content-length');
      return new Response(html, { status: response.status, headers });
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
