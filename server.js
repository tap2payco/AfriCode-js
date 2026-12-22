/**
 * AfriCode demo server for this repository (`bun start`).
 *
 * Serves the demo pages in ./pages through the same pipeline as
 * `africode start`: PORT/HOST, JSON request logs, /healthz and /readyz, and a
 * graceful shutdown on SIGTERM.
 */

import { BunHTTPServer } from './core/bun-runtime.js';

const server = new BunHTTPServer({
  projectRoot: import.meta.dir,
  pagesDir: 'pages',
  configPath: false,
  port: Number(process.env.PORT) || 3000,
  hostname: process.env.HOST || '0.0.0.0',
});

await server.start({ handleSignals: true });
