/**
 * Unit tests for the middleware system (middleware.js)
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { MiddlewareManager, loggerMiddleware, authMiddleware } from '../../core/middleware.js';

describe('Middleware System', () => {
  let manager;

  beforeEach(() => {
    manager = new MiddlewareManager();
  });

  describe('MiddlewareManager', () => {
    it('should initialize with empty middlewares', () => {
      expect(manager.middlewares).toEqual([]);
      expect(manager.count()).toBe(0);
    });

    it('should add middleware with use()', () => {
      const middleware = async (_ctx) => ({});
      manager.use(middleware);
      
      expect(manager.count()).toBe(1);
      expect(manager.middlewares.length).toBe(1);
    });

    it('should throw error for non-function middleware', () => {
      expect(() => {
        manager.use('not a function');
      }).toThrow('Middleware');
    });

    it('should run middleware pipeline', async () => {
      const context = { pathname: '/', req: { method: 'GET' } };
      
      const middleware1 = async (ctx) => {
        ctx.middleware1 = true;
        return {};
      };
      
      const middleware2 = async (ctx) => {
        ctx.middleware2 = true;
        return {};
      };
      
      manager.use(middleware1);
      manager.use(middleware2);
      
      const result = await manager.run(context);
      
      expect(result).toBeNull();
      expect(context.middleware1).toBe(true);
      expect(context.middleware2).toBe(true);
    });

    it('should return Response if middleware returns one', async () => {
      const context = { pathname: '/', req: { method: 'GET' } };
      const response = new Response('OK', { status: 200 });
      
      const middleware = async (_ctx) => response;
      
      manager.use(middleware);
      
      const result = await manager.run(context);
      
      expect(result).toBe(response);
    });

    it('should return response from middleware result', async () => {
      const context = { pathname: '/', req: { method: 'GET' } };
      const response = new Response('Unauthorized', { status: 401 });
      
      const middleware = async (_ctx) => ({
        response
      });
      
      manager.use(middleware);
      
      const result = await manager.run(context);
      
      expect(result).toBe(response);
    });

    it('should update context when middleware returns context', async () => {
      const context = { pathname: '/', req: { method: 'GET' }, original: 'value' };
      
      const middleware = async (ctx) => ({
        context: { ...ctx, modified: 'new value' }
      });
      
      manager.use(middleware);
      
      await manager.run(context);
      
      expect(context.original).toBe('value');
      expect(context.modified).toBe('new value');
    });

    it('should prevent concurrent execution', async () => {
      const context = { pathname: '/', req: { method: 'GET' } };
      
      const slowMiddleware = async (_ctx) => {
        // Simulate slow middleware
        await new Promise(resolve => setTimeout(resolve, 10));
        return {};
      };
      
      manager.use(slowMiddleware);
      
      // Run twice concurrently
      const promise1 = manager.run(context);
      const promise2 = manager.run(context);
      
      // Wait for both promises and check that one of them throws an error
      const results = await Promise.allSettled([promise1, promise2]);
      const rejected = results.filter(result => result.status === 'rejected');
      expect(rejected.length).toBeGreaterThan(0);
    });

    it('should clear middlewares', () => {
      manager.use(async (_ctx) => {});
      expect(manager.count()).toBe(1);
      
      manager.clear();
      expect(manager.count()).toBe(0);
      expect(manager.middlewares.length).toBe(0);
    });
  });

  describe('loggerMiddleware', () => {
    it('should create a logger middleware', () => {
      const middleware = loggerMiddleware();
      expect(typeof middleware).toBe('function');
    });

    it('should log request information', async () => {
      const context = { 
        pathname: '/test', 
        req: { method: 'GET' },
        // Mock frameworkLog to capture calls
        logCaptured: []
      };
      
      const middleware = loggerMiddleware();
      const result = await middleware(context);
      
      expect(result).toEqual({});
    });
  });

  describe('authMiddleware', () => {
    it('should create an auth middleware', () => {
      const middleware = authMiddleware();
      expect(typeof middleware).toBe('function');
    });

    it('should allow unprotected routes', async () => {
      const context = { pathname: '/public', req: { method: 'GET' } };
      const middleware = authMiddleware({ protectedPaths: ['/admin'] });
      
      const result = await middleware(context);
      
      expect(result).toEqual({});
    });

    it('should block protected routes without authorization', async () => {
      const context = { pathname: '/admin/dashboard', req: { method: 'GET' } };
      const middleware = authMiddleware({ 
        protectedPaths: ['/admin'],
        unauthorizedResponse: () => new Response('Forbidden', { status: 403 })
      });
      
      const result = await middleware(context);
      
      expect(result).toHaveProperty('response');
      expect(result.response.status).toBe(403);
    });

    it('should allow protected routes with authorization', async () => {
      const context = { pathname: '/admin/dashboard', req: { method: 'GET' } };
      const middleware = authMiddleware({ 
        protectedPaths: ['/admin'],
        authorize: () => true
      });
      
      const result = await middleware(context);
      
      expect(result).toEqual({});
    });
  });
});