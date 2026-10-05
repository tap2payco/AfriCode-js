/**
 * Compatibility router for legacy runtime entry points.
 * The canonical route scanner lives in core/router.js.
 */

import { FileSystemRouter } from './router.js';
import { join } from 'path';
import { pathToFileURL } from 'node:url';

export class FileBasedRouter {
  constructor(options = {}) {
    this.router = new FileSystemRouter(join(process.cwd(), options.pagesDir || 'pages'));
  }

  matchRoute(pathname) {
    const resolved = this.router.resolve(pathname);
    if (!resolved) {return null;}

    return {
      type: resolved.isApi ? "api" : "page",
      route: pathname,
      filePath: resolved.filePath,
      params: resolved.params || {},
      isDynamic: Boolean(resolved.isDynamic),
      isApi: Boolean(resolved.isApi),
      handler: null,
      component: null
    };
  }

  async loadRoute(routeMatch) {
    const moduleUrl = pathToFileURL(routeMatch.filePath).href;
    const module = await import(moduleUrl);
    if (routeMatch.type === "api") {
      routeMatch.handler = module.default || module;
      return routeMatch.handler;
    }

    routeMatch.component = module.default || module;
    return routeMatch.component;
  }

  getRoutes() {
    return this.router.getRoutes();
  }

  clearCache() {
    return;
  }
}

export default FileBasedRouter;
