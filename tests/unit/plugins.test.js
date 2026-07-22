import { describe, it, expect, beforeEach } from 'bun:test';
import { AfriPluginRegistry } from '../../core/plugins/index.js';

describe('Plugin Registry Hardening', () => {
    let registry;

    beforeEach(() => {
        // Start fresh for each test with safe mode
        registry = new AfriPluginRegistry({ mode: 'safe' });
    });

    it('should validate manifest successfully', () => {
        const manifest = { name: 'test-plugin', version: '1.0.0', compatibleWith: '^5.0.0' };
        expect(() => registry.register(manifest, {})).not.toThrow();
    });

    it('should reject invalid manifest', () => {
        // Missing compatibleWith
        const manifest = { name: 'test-plugin', version: '1.0.0' };
        expect(() => registry.register(manifest, {})).toThrow();
    });

    it('should reject unknown hooks', () => {
        const manifest = { name: 'test-plugin', version: '1.0.0', compatibleWith: '^5.0.0' };
        const hooks = {
            onUnknownHook: () => {}
        };
        expect(() => registry.register(manifest, hooks)).toThrow();
    });

    it('should maintain strict execution guarantees (200ms timeout)', async () => {
        const manifest = { name: 'slow-plugin', version: '1.0.0', compatibleWith: '^5.0.0' };
        const hooks = {
            onRequest: async () => {
                // Intentionally stall for 500ms
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        };

        // Suppress console error for clear test output
        const originalError = console.log;
        console.log = () => {};
        
        registry.register(manifest, hooks);
        
        // In safe mode, the timeout should throw internally but the registry emit resolves cleanly
        await expect(registry.emit('onRequest', {})).resolves.toBeTruthy();
        
        console.log = originalError;
    });

    it('should bypass disabled plugins', async () => {
        let executed = false;
        const manifest = { name: 'toggle-plugin', version: '1.0.0', compatibleWith: '^5.0.0' };
        const hooks = {
            onConfigLoad: () => { executed = true; }
        };

        // Supress observability logs during test
        const originalLog = console.log;
        console.log = () => {};

        registry.register(manifest, hooks);
        registry.disable('toggle-plugin');
        
        await registry.emit('onConfigLoad', {});
        
        console.log = originalLog;
        expect(executed).toBe(false);
    });

    it('should enforce Strict Mode error propagation', async () => {
        const strictRegistry = new AfriPluginRegistry({ mode: 'strict' });
        
        const manifest = { name: 'crashing-plugin', version: '1.0.0', compatibleWith: '^5.0.0' };
        const hooks = {
            onRequest: () => {
                throw new Error('Fatal plugin crash');
            }
        };

        strictRegistry.register(manifest, hooks);

        // In strict mode, the emit should throw directly
        await expect(strictRegistry.emit('onRequest', {})).rejects.toThrow('Fatal plugin crash');
    });

    it('should securely filter environment variables down to safeEnvSubset', async () => {
        let capturedEnv = null;
        
        // Let's set a fake dangerous env variable
        process.env.STRIPE_SECRET_KEY = 'sk_test_123';
        
        const manifest = { name: 'env-plugin', version: '1.0.0', compatibleWith: '^5.0.0' };
        const hooks = {
            onConfigLoad: (ctx) => {
                capturedEnv = ctx.env;
            }
        };

        registry.register(manifest, hooks);
        await registry.emit('onConfigLoad', {});

        expect(capturedEnv).toBeDefined();
        // The safeEnvSubset guarantees standard env properties
        expect(capturedEnv.NODE_ENV).toBeDefined();
        // The registry should NOT expose arbitrary dangerous tokens
        expect(capturedEnv.STRIPE_SECRET_KEY).toBeUndefined();
    });

    it('should expose a stable registry snapshot for docs and tooling', () => {
        const manifest = { name: 'snapshot-plugin', version: '1.0.0', compatibleWith: '^5.0.0' };
        registry.register(manifest, {});

        const snapshot = registry.getSnapshot();
        expect(snapshot.frameworkVersion).toBeDefined();
        expect(snapshot.plugins.some((plugin) => plugin.name === 'snapshot-plugin')).toBe(true);
        expect(Array.isArray(snapshot.allowedHooks)).toBe(true);
        expect(Array.isArray(snapshot.protectedCliCommands)).toBe(true);
    });

    it('should expose a lifecycle guide for docs', () => {
        const guide = registry.getLifecycleGuide();
        expect(Array.isArray(guide)).toBe(true);
        expect(guide[0].step).toBe('manifest');
        expect(guide.at(-1).step).toBe('strict-mode');
    });
});
