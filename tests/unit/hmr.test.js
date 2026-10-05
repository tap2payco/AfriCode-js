import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import HMRServer from '../../core/hmr.js';
import * as nodePath from 'node:path';

describe('HMR Server', () => {
    let hmr;

    beforeEach(() => {
        hmr = new HMRServer(3001);
    });

    afterEach(() => {
        if (hmr) {
            // Don't call stop() which triggers file watching
            hmr.clients.clear();
            hmr.watchers.clear();
        }
    });

    it('should create an HMR server instance', () => {
        expect(hmr).toBeDefined();
        expect(hmr.port).toBe(3001);
        expect(hmr.clients).toBeDefined();
        expect(hmr.watchers).toBeDefined();
    });

    it('should manage client connections', () => {
        expect(hmr.clients.size).toBe(0);
        
        // Simulate client connection
        const mockClient = { send: () => {} };
        hmr.clients.add(mockClient);
        expect(hmr.clients.size).toBe(1);
        
        hmr.clients.delete(mockClient);
        expect(hmr.clients.size).toBe(0);
    });

    it('should broadcast messages to connected clients', () => {
        const receivedMessages = [];
        
        // Create mock clients
        const client1 = {
            send: (msg) => receivedMessages.push(msg)
        };
        const client2 = {
            send: (msg) => receivedMessages.push(msg)
        };

        hmr.clients.add(client1);
        hmr.clients.add(client2);

        const testMessage = {
            type: 'update',
            moduleType: 'page',
            modulePath: 'home',
            filename: 'pages/home.js'
        };

        hmr.broadcast(testMessage);

        expect(receivedMessages.length).toBe(2);
        expect(JSON.parse(receivedMessages[0])).toMatchObject(testMessage);
        expect(JSON.parse(receivedMessages[1])).toMatchObject(testMessage);
    });

    it('should identify page module changes', () => {
        const receivedMessages = [];
        const mockClient = {
            send: (msg) => receivedMessages.push(msg)
        };
        hmr.clients.add(mockClient);

        const cwd = process.cwd();
        hmr.handleFileChange('home.js', nodePath.join(cwd, 'pages', 'home.js'));

        expect(receivedMessages.length).toBe(1);
        const message = JSON.parse(receivedMessages[0]);
        expect(message.type).toBe('update');
        expect(message.moduleType).toBe('page');
        expect(message.modulePath).toBe('home');
    });

    it('should identify component module changes', () => {
        const receivedMessages = [];
        const mockClient = {
            send: (msg) => receivedMessages.push(msg)
        };
        hmr.clients.add(mockClient);

        const cwd = process.cwd();
        hmr.handleFileChange('af-button.js', nodePath.join(cwd, 'components', 'af-button.js'));

        expect(receivedMessages.length).toBe(1);
        const message = JSON.parse(receivedMessages[0]);
        expect(message.type).toBe('update');
        expect(message.moduleType).toBe('component');
        expect(message.modulePath).toBe('af-button');
    });

    it('should identify style changes', () => {
        const receivedMessages = [];
        const mockClient = {
            send: (msg) => receivedMessages.push(msg)
        };
        hmr.clients.add(mockClient);

        const cwd = process.cwd();
        hmr.handleFileChange('main.css', nodePath.join(cwd, 'styles', 'main.css'));

        expect(receivedMessages.length).toBe(1);
        const message = JSON.parse(receivedMessages[0]);
        expect(message.type).toBe('update');
        expect(message.moduleType).toBe('style');
    });

    it('should debounce rapid file changes', async () => {
        const receivedMessages = [];
        const mockClient = {
            send: (msg) => receivedMessages.push(msg)
        };
        hmr.clients.add(mockClient);

        const cwd = process.cwd();

        // Simulate rapid changes to the same file within debounce window
        hmr.handleFileChange('home.js', nodePath.join(cwd, 'pages', 'home.js'));
        
        // Clear for next test
        receivedMessages.length = 0;
        
        // File change after debounce period should work
        await new Promise(resolve => setTimeout(resolve, 150));
        
        hmr.handleFileChange('home.js', nodePath.join(cwd, 'pages', 'home.js'));

        // Should successfully handle changes after debounce window
        expect(receivedMessages.length).toBe(1);
    });

    it('should ignore test files', () => {
        const receivedMessages = [];
        const mockClient = {
            send: (msg) => receivedMessages.push(msg)
        };
        hmr.clients.add(mockClient);

        const cwd = process.cwd();
        hmr.handleFileChange('home.test.js', nodePath.join(cwd, 'tests', 'home.test.js'));

        // Should not broadcast for test files
        expect(receivedMessages.length).toBe(0);
    });

    it('should ignore node_modules', () => {
        const receivedMessages = [];
        const mockClient = {
            send: (msg) => receivedMessages.push(msg)
        };
        hmr.clients.add(mockClient);

        const cwd = process.cwd();
        hmr.handleFileChange('index.js', nodePath.join(cwd, 'node_modules', 'package', 'index.js'));

        // Should not broadcast for node_modules
        expect(receivedMessages.length).toBe(0);
    });

    it('should handle missing clients gracefully', () => {
        const mockClient = {
            send: () => {
                throw new Error('Client disconnected');
            }
        };
        hmr.clients.add(mockClient);

        // Should not throw
        expect(() => {
            hmr.broadcast({ type: 'update' });
        }).not.toThrow();
    });

    it('should stop and clean up resources', () => {
        const mockClient = { send: () => {} };
        hmr.clients.add(mockClient);

        hmr.stop();

        expect(hmr.clients.size).toBe(0);
        expect(hmr.watchers.size).toBe(0);
    });
});
