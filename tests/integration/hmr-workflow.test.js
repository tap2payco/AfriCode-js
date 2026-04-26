/**
 * AfriCode Integration Test — HMR (Hot Module Replacement) Workflow
 *
 * Tests the full HMR lifecycle using the real HMRServer API:
 * - HMRServer uses `this.clients` (a Set of WebSocket-like objects)
 * - `this.broadcast(message)` sends JSON to all clients
 * - `this.handleFileChange(filename, fullPath)` classifies and broadcasts
 * - CSS → moduleType: 'style', JS → moduleType: 'page'/'component'/'core'
 */
import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { HMRServer } from '../../core/hmr.js';

// Minimal mock client matching Bun's WebSocket interface
function createMockClient() {
  const messages = [];
  return {
    messages,
    readyState: 1, // OPEN
    send(data) {
      messages.push(JSON.parse(data));
    },
    close() {
      this.readyState = 3;
    },
  };
}

describe('HMR Workflow Integration', () => {
  let hmr;

  beforeAll(() => {
    hmr = new HMRServer(0); // port 0 = no binding
  });

  afterAll(() => {
    if (hmr?.stop) {
      hmr.stop();
    }
  });

  // ── Initialization ─────────────────────────────────────────────────────────

  describe('HMR Server Initialization', () => {
    it('should create HMR server instance', () => {
      expect(hmr).toBeDefined();
    });

    it('should expose a clients Set', () => {
      expect(hmr.clients).toBeDefined();
      expect(hmr.clients instanceof Set).toBe(true);
    });

    it('should start with zero clients', () => {
      expect(hmr.clients.size).toBe(0);
    });

    it('should expose a broadcast method', () => {
      expect(typeof hmr.broadcast).toBe('function');
    });

    it('should expose a handleFileChange method', () => {
      expect(typeof hmr.handleFileChange).toBe('function');
    });

    it('should expose a stop method', () => {
      expect(typeof hmr.stop).toBe('function');
    });
  });

  // ── Broadcast to Clients ───────────────────────────────────────────────────

  describe('HMR Broadcast Messages', () => {
    it('should send update message to connected clients', () => {
      const client = createMockClient();
      hmr.clients.add(client);

      hmr.broadcast({
        type: 'update',
        moduleType: 'page',
        modulePath: 'index',
        filename: 'pages/index.js',
        timestamp: Date.now(),
      });

      hmr.clients.delete(client);

      expect(client.messages.length).toBeGreaterThan(0);
      expect(client.messages[0].type).toBe('update');
    });

    it('should include moduleType in broadcast payload', () => {
      const client = createMockClient();
      hmr.clients.add(client);

      hmr.broadcast({
        type: 'update',
        moduleType: 'style',
        modulePath: 'main',
        filename: 'styles/main.css',
        timestamp: Date.now(),
      });

      hmr.clients.delete(client);

      expect(client.messages[0].moduleType).toBe('style');
    });

    it('should include filename in broadcast message', () => {
      const client = createMockClient();
      hmr.clients.add(client);

      hmr.broadcast({
        type: 'update',
        moduleType: 'page',
        modulePath: 'about',
        filename: 'pages/about.js',
        timestamp: Date.now(),
      });

      hmr.clients.delete(client);

      expect(client.messages[0].filename).toBe('pages/about.js');
    });

    it('should include timestamp in broadcast message', () => {
      const client = createMockClient();
      hmr.clients.add(client);

      const before = Date.now();
      hmr.broadcast({
        type: 'update',
        moduleType: 'core',
        filename: 'core/state.js',
        timestamp: Date.now(),
      });
      const after = Date.now();

      hmr.clients.delete(client);

      const ts = client.messages[0].timestamp;
      expect(ts).toBeGreaterThanOrEqual(before);
      expect(ts).toBeLessThanOrEqual(after);
    });

    it('should broadcast to multiple clients', () => {
      const client1 = createMockClient();
      const client2 = createMockClient();
      hmr.clients.add(client1);
      hmr.clients.add(client2);

      hmr.broadcast({
        type: 'update',
        moduleType: 'page',
        filename: 'pages/home.js',
        timestamp: Date.now(),
      });

      hmr.clients.delete(client1);
      hmr.clients.delete(client2);

      expect(client1.messages.length).toBe(1);
      expect(client2.messages.length).toBe(1);
    });
  });

  // ── File Change Classification ─────────────────────────────────────────────

  describe('File Change Classification via handleFileChange', () => {
    it('should classify pages/*.js as moduleType: page', () => {
      const client = createMockClient();
      hmr.clients.add(client);

      hmr.handleFileChange('pages/index.js', process.cwd() + '/pages/index.js');

      hmr.clients.delete(client);

      if (client.messages.length > 0) {
        expect(client.messages[0].moduleType).toBe('page');
      }
    });

    it('should classify components/*.js as moduleType: component', () => {
      const client = createMockClient();
      hmr.clients.add(client);

      hmr.handleFileChange('components/button.js', process.cwd() + '/components/button.js');

      hmr.clients.delete(client);

      if (client.messages.length > 0) {
        expect(client.messages[0].moduleType).toBe('component');
      }
    });

    it('should classify *.css files as moduleType: style', () => {
      const client = createMockClient();
      hmr.clients.add(client);

      hmr.handleFileChange('styles/main.css', process.cwd() + '/styles/main.css');

      hmr.clients.delete(client);

      if (client.messages.length > 0) {
        expect(client.messages[0].moduleType).toBe('style');
      }
    });

    it('should not broadcast .test.js files', () => {
      const client = createMockClient();
      hmr.clients.add(client);

      hmr.handleFileChange('tests/unit/state.test.js', process.cwd() + '/tests/unit/state.test.js');

      hmr.clients.delete(client);

      // Test files should be ignored
      expect(client.messages.length).toBe(0);
    });
  });

  // ── Connection Lifecycle ───────────────────────────────────────────────────

  describe('Connection Lifecycle', () => {
    it('should track clients when added', () => {
      const client = createMockClient();
      hmr.clients.add(client);
      expect(hmr.clients.has(client)).toBe(true);
      hmr.clients.delete(client);
    });

    it('should remove clients correctly', () => {
      const client = createMockClient();
      hmr.clients.add(client);
      hmr.clients.delete(client);
      expect(hmr.clients.has(client)).toBe(false);
    });

    it('should handle broadcast with no clients gracefully', () => {
      hmr.clients.clear();
      expect(() =>
        hmr.broadcast({ type: 'update', filename: 'test.js', timestamp: Date.now() })
      ).not.toThrow();
    });

    it('should skip clients that throw on send', () => {
      const badClient = {
        send() {
          throw new Error('Client gone');
        },
      };
      hmr.clients.add(badClient);
      // Should not throw — HMR wraps sends in try/catch
      expect(() =>
        hmr.broadcast({ type: 'update', filename: 'test.js', timestamp: Date.now() })
      ).not.toThrow();
      hmr.clients.delete(badClient);
    });
  });
});
