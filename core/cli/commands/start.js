/**
 * `africode start` — run a project in production on Bun.
 *
 * - Listens on PORT / HOST (default 3000 on 0.0.0.0, as containers expect),
 *   falling back to africode.config.js `server.port` / `server.host`.
 * - Logs one JSON line per request, with a request id echoed in X-Request-Id.
 * - Serves GET /healthz (liveness) and GET /readyz (readiness).
 * - On SIGTERM or SIGINT, reports not-ready, drains in-flight requests for up
 *   to SHUTDOWN_TIMEOUT_MS (default 10000), then exits.
 */

import { BunHTTPServer } from '../../bun-runtime.js';

export async function start() {
  process.env.NODE_ENV ||= 'production';

  const server = new BunHTTPServer({
    projectRoot: process.cwd(),
    port: process.env.PORT ? Number(process.env.PORT) : undefined,
    hostname: process.env.HOST || undefined,
  });

  await server.start({
    handleSignals: true,
    shutdownTimeoutMs: Number(process.env.SHUTDOWN_TIMEOUT_MS) || 10000,
  });

  return server;
}
