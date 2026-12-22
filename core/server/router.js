/**
 * AfriCode API route helper.
 *
 * Runs one request against a project's API routes through BunHTTPServer, so a
 * handler receives the same context here as under `africode dev` and
 * `africode start`.
 */

import { BunHTTPServer } from '../bun-runtime.js';

/**
 * Handle a request if it matches an API route.
 *
 * @param {Request} req
 * @param {{ projectRoot?: string, pagesDir?: string, reloadRoutes?: boolean }} [options]
 * @returns {Promise<Response|null>} The route's response, or null when no API route matches
 */
export async function handleApiRequest(req, options = {}) {
  const server = new BunHTTPServer({
    projectRoot: options.projectRoot,
    pagesDir: options.pagesDir,
    dev: options.reloadRoutes === true,
  });
  await server.loadProjectConfig();

  const route = server.router.resolve(new URL(req.url).pathname);
  if (!route?.isApi) {
    return null;
  }
  return server.handleRequest(req);
}
