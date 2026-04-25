/**
 * AfriCode Router Tests
 * Tests for file-based routing with dynamic routes
 */

import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { FileSystemRouter } from '../../core/router.js';
import { mkdir, writeFile, rmdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const TEST_DIR = './test-pages-router';

describe('FileSystemRouter', () => {
  beforeAll(async () => {
    // Create test directory structure
    await mkdir(TEST_DIR, { recursive: true });
    await mkdir(path.join(TEST_DIR, 'api'), { recursive: true });
    await mkdir(path.join(TEST_DIR, 'users'), { recursive: true });
    await mkdir(path.join(TEST_DIR, 'posts'), { recursive: true });

    // Create test files
    const files = {
      'index.js': 'export default () => "Home"',
      'about.html': '<h1>About</h1>',
      'api/status.js': 'export default () => ({ ok: true })',
      'api/users.js': 'export default () => []',
      'users/index.html': '<h1>Users List</h1>',
      'users/[id].js': 'export default (params) => params.id',
      'posts/[slug].html': '<h1>Post</h1>',
      'posts/[...rest].js': 'export default (params) => params.rest'
    };

    for (const [filePath, content] of Object.entries(files)) {
      const fullPath = path.join(TEST_DIR, filePath);
      await writeFile(fullPath, content);
    }
  });

  afterAll(async () => {
    // Clean up test directory
    if (existsSync(TEST_DIR)) {
      // Recursive delete
      const fs = await import('fs/promises');
      await fs.rm(TEST_DIR, { recursive: true, force: true });
    }
  });

  describe('Route Resolution', () => {
    it('should resolve root index route', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result = router.resolve('/');

      expect(result).not.toBeNull();
      expect(result.filePath).toContain('index.js');
      expect(result.isApi).toBe(false);
      expect(result.params).toEqual({});
    });

    it('should resolve static page routes', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result = router.resolve('/about');

      expect(result).not.toBeNull();
      expect(result.filePath).toContain('about.html');
      expect(result.isApi).toBe(false);
    });

    it('should resolve API routes', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result = router.resolve('/api/status');

      expect(result).not.toBeNull();
      expect(result.isApi).toBe(true);
      // Normalize path separators for Windows compatibility
      expect(result.filePath.replace(/\\/g, '/')).toContain('api/status.js');
    });

    it('should handle trailing slashes', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result1 = router.resolve('/about');
      const result2 = router.resolve('/about/');

      // Both should resolve the same (second strips trailing slash)
      expect(result1).not.toBeNull();
      expect(result2).not.toBeNull();
    });

    it('should return null for non-existent routes', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result = router.resolve('/non-existent');

      expect(result).toBeNull();
    });
  });

  describe('Dynamic Routes', () => {
    it('should resolve dynamic routes with params', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result = router.resolve('/users/123');

      expect(result).not.toBeNull();
      expect(result.filePath).toContain('[id].js');
      expect(result.isDynamic).toBe(true);
      expect(result.params).toEqual({ id: '123' });
    });

    it('should resolve catch-all routes with multiple segments', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result = router.resolve('/posts/2024/april/hello-world');

      expect(result).not.toBeNull();
      expect(result.isDynamic).toBe(true);
      expect(result.params.rest).toBe('2024/april/hello-world');
    });

    it('should preserve param values', () => {
      const router = new FileSystemRouter(TEST_DIR);

      const result1 = router.resolve('/users/john');
      expect(result1.params.id).toBe('john');

      const result2 = router.resolve('/users/42');
      expect(result2.params.id).toBe('42');
    });

    it('should resolve single-segment dynamic routes before catch-all', () => {
      const router = new FileSystemRouter(TEST_DIR);
      // /posts/hello matches [slug] before [...rest]
      const result = router.resolve('/posts/hello');

      expect(result).not.toBeNull();
      expect(result.params.slug).toBe('hello');
      expect(result.params.rest).toBeUndefined();
    });

    it('should resolve catch-all with multiple segments when needed', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result = router.resolve('/posts/2024/april/01/my-post');

      expect(result).not.toBeNull();
      expect(result.params.rest).toBe('2024/april/01/my-post');
    });
  });

  describe('Route Priority', () => {
    it('should prioritize exact matches over dynamic routes', () => {
      const router = new FileSystemRouter(TEST_DIR);
      
      // Create a scenario where both exact and dynamic could match
      const staticResult = router.resolve('/users');
      const dynamicResult = router.resolve('/users/123');

      // /users should match users/index.html (exact)
      expect(staticResult.filePath).toContain('index.html');

      // /users/123 should match users/[id].js (dynamic)
      expect(dynamicResult.filePath).toContain('[id].js');
    });
  });

  describe('Route Manifest', () => {
    it('should generate route manifest', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const manifest = router.getManifest();

      expect(manifest).toHaveProperty('timestamp');
      expect(manifest).toHaveProperty('pages');
      expect(manifest).toHaveProperty('apis');
      expect(typeof manifest.timestamp).toBe('string');
    });

    it('should include all routes in manifest', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const manifest = router.getManifest();

      // Should have root route
      expect(manifest.pages['/']).toBeDefined();

      // Should have API routes
      expect(manifest.apis['/api/status']).toBeDefined();
      expect(manifest.apis['/api/users']).toBeDefined();
    });

    it('should mark dynamic routes in manifest', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const manifest = router.getManifest();

      // Dynamic route should be marked
      const dynamicRoute = Object.values(manifest.pages).find(r => r.dynamic);
      expect(dynamicRoute).toBeDefined();
      expect(dynamicRoute.dynamic).toBe(true);
    });
  });

  describe('getRoutes', () => {
    it('should return routes list', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const routes = router.getRoutes();

      expect(routes).toHaveProperty('pages');
      expect(routes).toHaveProperty('apis');
      expect(Array.isArray(routes.pages)).toBe(true);
      expect(Array.isArray(routes.apis)).toBe(true);
    });

    it('should include dynamic flag in routes', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const routes = router.getRoutes();

      // Find a dynamic route
      const dynamicRoute = routes.pages.find(r => r.isDynamic);
      expect(dynamicRoute).toBeDefined();
      expect(dynamicRoute.isDynamic).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle nested directories', () => {
      const router = new FileSystemRouter(TEST_DIR);
      const result = router.resolve('/users');

      expect(result).not.toBeNull();
    });

    it('should handle multiple dynamic segments', async () => {
      // Create test file with multiple params
      const multiParamDir = './test-multi-param';
      await mkdir(multiParamDir, { recursive: true });
      await mkdir(path.join(multiParamDir, 'posts'), { recursive: true });
      await mkdir(path.join(multiParamDir, 'posts', '[author]'), { recursive: true });

      await writeFile(path.join(multiParamDir, 'posts', '[author]', '[id].js'), '');

      const router = new FileSystemRouter(multiParamDir);
      const result = router.resolve('/posts/john/42');

      expect(result).not.toBeNull();
      expect(result.params.author).toBe('john');
      expect(result.params.id).toBe('42');

      // Cleanup
      await import('fs/promises').then(fs => 
        fs.rm(multiParamDir, { recursive: true, force: true })
      );
    });
  });
});
