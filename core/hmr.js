/**
 * HMR Server - Hot Module Replacement for AfriCode
 * 
 * Provides:
 * - WebSocket server for dev clients
 * - File watcher for source changes
 * - Module update broadcasting
 * - Graceful reload handling
 */

import * as nodePath from 'node:path';
import { watch } from 'node:fs';
import { frameworkLog } from './logging.js';

export class HMRServer {
    constructor(port = 3001) {
        this.port = port;
        this.clients = new Set();
        this.watchers = new Map();
        this.fileChanges = new Map();
    }

    /**
     * Start HMR WebSocket server
     */
    start(devServer) {
        const hmrPort = this.port;
        void hmrPort;
        
        // Upgrade HTTP connections to WebSocket
        devServer.upgrade({
            open(ws) {
                frameworkLog('log', `[HMR] Client connected from ${ws.remoteAddress}`);
                this.clients.add(ws);
            },
            message(ws, message) {
                // Handle ping/pong and client messages
                try {
                    const data = JSON.parse(message);
                    if (data.type === 'ping') {
                        ws.send(JSON.stringify({ type: 'pong' }));
                    }
                } catch {
                    // Invalid message, ignore
                }
            },
            close(ws) {
                this.clients.delete(ws);
                frameworkLog('log', `[HMR] Client disconnected`);
            }
        });

        // Start file watching
        this.watchDirectory(process.cwd());
        frameworkLog('log', `[HMR] Watching for changes...`);
    }

    /**
     * Watch directory for changes recursively
     */
    watchDirectory(dir, prefix = '') {
        void prefix;
        const ignoreDirs = new Set([
            'node_modules', '.git', 'dist', '.bun', 'build',
            '.next', 'coverage', 'test-results'
        ]);

        try {
            const watcher = watch(dir, { recursive: true }, (eventType, filename) => {
                if (!filename) {return;}

                const fullPath = nodePath.join(dir, filename);
                const dirName = nodePath.dirname(filename);

                // Ignore node_modules, build files, etc.
                if (ignoreDirs.has(dirName.split(nodePath.sep)[0])) {return;}
                if (filename.includes('node_modules')) {return;}
                if (filename.endsWith('.test.js')) {return;}

                // Only watch JS, JSX, TS, TSX, CSS, HTML
                const validExts = ['.js', '.jsx', '.ts', '.tsx', '.css', '.html'];
                if (!validExts.some(ext => filename.endsWith(ext))) {return;}

                // Debounce rapid changes
                const changeKey = fullPath;
                if (this.fileChanges.has(changeKey)) {
                    clearTimeout(this.fileChanges.get(changeKey));
                }

                const timeoutId = setTimeout(() => {
                    this.handleFileChange(filename, fullPath);
                    this.fileChanges.delete(changeKey);
                }, 100);

                this.fileChanges.set(changeKey, timeoutId);
            });

            this.watchers.set(dir, watcher);
        } catch (err) {
            frameworkLog('error', `[HMR] Failed to watch ${dir}:`, err.message);
        }
    }

    /**
     * Handle file change - determine type and broadcast update
     */
    handleFileChange(filename, fullPath) {
        const ext = nodePath.extname(filename);
        const relativePath = nodePath.relative(process.cwd(), fullPath);
        const normalizedPath = relativePath.replace(/\\/g, '/'); // Normalize Windows paths

        // Filter out ignored files
        if (normalizedPath.includes('node_modules')) {return;}
        if (normalizedPath.includes('.test.')) {return;}
        if (normalizedPath.includes('test/')) {return;}

        frameworkLog('log', `[HMR] File changed: ${normalizedPath}`);

        // Determine module type and extract clean path
        let moduleType = 'unknown';
        let modulePath = normalizedPath;

        if (normalizedPath.includes('pages/') && (ext === '.js' || ext === '.html')) {
            moduleType = 'page';
            // Extract just the page name from the path
            const match = normalizedPath.match(/pages\/([^/]+)/);
            modulePath = match ? match[1].replace(ext, '') : normalizedPath;
        } else if (normalizedPath.includes('components/') && ext === '.js') {
            moduleType = 'component';
            // Extract just the component name
            const match = normalizedPath.match(/components\/([^/]+)/);
            modulePath = match ? match[1].replace(ext, '') : normalizedPath;
        } else if (normalizedPath.includes('core/') && ext === '.js') {
            moduleType = 'core';
            // Extract just the module name
            const match = normalizedPath.match(/core\/([^/]+)/);
            modulePath = match ? match[1].replace(ext, '') : normalizedPath;
        } else if (ext === '.css') {
            moduleType = 'style';
        } else if (ext === '.html') {
            moduleType = 'markup';
        }

        // Broadcast change to all connected clients
        this.broadcast({
            type: 'update',
            moduleType,
            modulePath,
            filename: normalizedPath,
            timestamp: Date.now()
        });
    }

    /**
     * Broadcast message to all connected clients
     */
    broadcast(message) {
        const payload = JSON.stringify(message);
        let successCount = 0;

        for (const client of this.clients) {
            try {
                client.send(payload);
                successCount++;
            } catch {
                // Client disconnected, will be cleaned up on next event
            }
        }

        if (successCount > 0) {
            frameworkLog('log', `[HMR] Broadcasted update to ${successCount} client(s)`);
        }
    }

    /**
     * Stop all watchers and close WebSocket connections
     */
    stop() {
        // Clear pending debounce timers
        for (const timeoutId of this.fileChanges.values()) {
            clearTimeout(timeoutId);
        }
        this.fileChanges.clear();

        for (const watcher of this.watchers.values()) {
            try {
                watcher.close();
            } catch {
                // Ignore close errors
            }
        }
        this.watchers.clear();
        this.clients.clear();
        frameworkLog('log', `[HMR] Server stopped`);
    }
}

/**
 * Create HMR server instance
 */
export function createHMRServer(port = 3001) {
    return new HMRServer(port);
}

export default HMRServer;
