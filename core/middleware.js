/**
 * AfriCode Middleware System
 * Core request interception pipeline
 *
 * @module core/middleware
 */

import { frameworkLog } from './logging.js';
import { AfriCodeError } from './errors.js';

export class MiddlewareManager {
  constructor() {
    this.middlewares = [];
    this.isRunning = false;
  }

  /**
   * Add middleware to the pipeline
   * @param {Function} fn - Middleware function
   * @param {string} [name] - Optional name for debugging
   * @returns {MiddlewareManager}
   */
  use(fn, name = null) {
    if (typeof fn !== 'function') {
      throw new AfriCodeError('Middleware must be a function', 'MIDDLEWARE_INVALID', {}, 500);
    }

    // Wrap with name and error handling
    const wrappedFn = async (context) => {
      const startTime = Date.now();
      try {
        frameworkLog('debug', `[Middleware] Running ${name || 'anonymous'} middleware`);
        const result = await fn(context);
        
        const duration = Date.now() - startTime;
        frameworkLog('debug', `[Middleware] ${name || 'anonymous'} completed in ${duration}ms`);
        
        return result;
      } catch (error) {
        frameworkLog('error', `[Middleware] Error in ${name || 'anonymous'}: ${error.message}`);
        throw new AfriCodeError(`Middleware error in ${name || 'anonymous'}: ${error.message}`, 'MIDDLEWARE_EXECUTION_ERROR', { cause: error }, 500);
      }
    };
    
    // Store metadata in a WeakMap to avoid modifying the function object
    this.middlewareMeta = this.middlewareMeta || new WeakMap();
    this.middlewareMeta.set(wrappedFn, {
      original: fn,
      name: name || fn.name || 'anonymous'
    });
    
    this.middlewares.push(wrappedFn);
    return this;
  }

  /**
   * Run middleware pipeline
   * @param {Object} context - Request context
   * @returns {Promise<Response|null>}
   */
  async run(context) {
    if (this.isRunning) {
      throw new AfriCodeError('Middleware pipeline is already running', 'MIDDLEWARE_ALREADY_RUNNING', {}, 500);
    }
    
    this.isRunning = true;
    
    try {
      for (const mw of this.middlewares) {
        const result = await mw(context);

        if (result instanceof Response) {
          return result;
        }

        // middleware can short-circuit request
        if (result?.response) {
          return result.response;
        }

        // allow mutation of context
        if (result?.context) {
          Object.assign(context, result.context);
        }
      }

      return null;
    } finally {
      this.isRunning = false;
    }
  }
  
  /**
   * Get middleware count
   * @returns {number}
   */
  count() {
    return this.middlewares.length;
  }
  
  /**
   * Clear all middlewares
   */
  clear() {
    this.middlewares = [];
    return this;
  }
}

/**
 * Logging middleware - logs all requests
 */
export function loggerMiddleware() {
  return async (ctx) => {
    frameworkLog('log', `[AfriCode] ${ctx.req.method} ${ctx.pathname}`);
    return {};
  };
}

/**
 * Opt-in auth guard middleware for protected routes.
 */
export function authMiddleware(options = {}) {
  return async (ctx) => {
    const {
      protectedPaths = [],
      authorize = () => false,
      unauthorizedResponse = () => new Response('Unauthorized', { status: 401 })
    } = options;

    const isProtected = protectedPaths.some((path) => ctx.pathname.startsWith(path));

    if (isProtected) {
      const isAllowed = await authorize(ctx);

      if (!isAllowed) {
        return {
          response: unauthorizedResponse(ctx)
        };
      }
    }

    return {};
  };
}
