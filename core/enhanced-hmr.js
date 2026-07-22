/**
 * Enhanced HMR Middleware for AfriCode v5.0.0
 * Zero-downtime hot reload with session preservation
 *
 * Features:
 * - WebSocket-based file watching
 * - Graceful module replacement
 * - Database connection persistence
 * - Session state retention
 * - Soft reloads without full restart
 */

import { watch } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { frameworkLog } from './logging.js';

export class EnhancedHMRMiddleware {
    constructor(options = {}) {
        this.options = {
            port: options.port || 3001,
            watchPaths: options.watchPaths || ['pages', 'components', 'core', 'styles'],
            ignorePatterns: options.ignorePatterns || [
                'node_modules',
                '.git',
                'dist',
                '.bun',
                'build',
                'coverage',
                'test-results',
                '*.test.js',
                '*.spec.js'
            ],
            debounceMs: options.debounceMs || 100,
            ...options
        };

        this.clients = new Set();
        this.watchers = new Map();
        this.fileChanges = new Map();
        this.sessions = new Map(); // Store session data during reloads
        this.dbConnections = new Map(); // Preserve database connections
    }

    /**
     * Initialize HMR server with Bun.serve integration
     */
    async initialize(devServer) {
        frameworkLog('log', `[HMR] Initializing enhanced hot reload on port ${this.options.port}`);

        // Setup WebSocket upgrade handler
        devServer.upgrade({
            open: (ws) => this.handleClientConnect(ws),
            message: (ws, message) => this.handleClientMessage(ws, message),
            close: (ws) => this.handleClientDisconnect(ws)
        });

        // Start file watching
        await this.startFileWatching();

        frameworkLog('log', `[HMR] Watching ${this.options.watchPaths.length} paths for changes...`);
    }

    /**
     * Handle new client connection
     */
    handleClientConnect(ws) {
        frameworkLog('log', `[HMR] Client connected from ${ws.remoteAddress}`);
        this.clients.add(ws);

        // Send welcome message with current state
        ws.send(JSON.stringify({
            type: 'welcome',
            timestamp: Date.now(),
            sessionId: this.generateSessionId()
        }));
    }

    /**
     * Handle client messages (ping, session data, etc.)
     */
    handleClientMessage(ws, message) {
        try {
            const data = JSON.parse(message);

            switch (data.type) {
                case 'ping':
                    ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
                    break;

                case 'session-data':
                    // Store session data for preservation during reloads
                    this.sessions.set(data.sessionId, data.data);
                    break;

                case 'db-connection':
                    // Preserve database connection state
                    this.dbConnections.set(data.connectionId, data.state);
                    break;

                default:
                    frameworkLog('log', `[HMR] Unknown message type: ${data.type}`);
                    break;
            }
        } catch (error) {
            frameworkLog('error', '[HMR] Error parsing client message:', error);
        }
    }

    /**
     * Handle client disconnection
     */
    handleClientDisconnect(ws) {
        frameworkLog('log', '[HMR] Client disconnected');
        this.clients.delete(ws);
    }

    /**
     * Start watching files for changes
     */
    async startFileWatching() {
        const watchPromises = this.options.watchPaths.map(path =>
            this.watchDirectory(path)
        );

        await Promise.all(watchPromises);
    }

    /**
     * Watch a directory recursively
     */
    async watchDirectory(dirPath) {
        try {
            const watcher = watch(dirPath, { recursive: true }, (eventType, filename) => {
                if (!filename) return;

                const fullPath = join(dirPath, filename);

                // Check ignore patterns
                if (this.shouldIgnoreFile(fullPath)) return;

                // Debounce rapid changes
                const changeKey = fullPath;
                if (this.fileChanges.has(changeKey)) {
                    clearTimeout(this.fileChanges.get(changeKey));
                }

                const timeoutId = setTimeout(() => {
                    this.handleFileChange(filename, fullPath);
                    this.fileChanges.delete(changeKey);
                }, this.options.debounceMs);

                this.fileChanges.set(changeKey, timeoutId);
            });

            this.watchers.set(dirPath, watcher);
            frameworkLog('log', `[HMR] Watching directory: ${dirPath}`);

        } catch (error) {
            frameworkLog('error', `[HMR] Failed to watch ${dirPath}:`, error.message);
        }
    }

    /**
     * Check if file should be ignored
     */
    shouldIgnoreFile(filePath) {
        const normalizedPath = filePath.replace(/\\/g, '/');

        return this.options.ignorePatterns.some(pattern => {
            if (pattern.includes('*')) {
                // Simple glob matching
                const regex = new RegExp(pattern.replace(/\*/g, '.*'));
                return regex.test(normalizedPath);
            }
            return normalizedPath.includes(pattern);
        });
    }

    /**
     * Handle file change and determine reload strategy
     */
    handleFileChange(filename, fullPath) {
        const ext = extname(filename);
        const relativePath = this.getRelativePath(fullPath);

        frameworkLog('log', `[HMR] File changed: ${relativePath}`);

        // Determine change type and reload strategy
        const changeType = this.classifyChange(filename, ext);

        switch (changeType) {
            case 'page':
                this.handlePageChange(relativePath);
                break;

            case 'component':
                this.handleComponentChange(relativePath);
                break;

            case 'core':
                this.handleCoreChange(relativePath);
                break;

            case 'style':
                this.handleStyleChange(relativePath);
                break;

            case 'config':
                this.handleConfigChange(relativePath);
                break;

            default:
                this.handleGenericChange(relativePath);
        }
    }

    /**
     * Classify the type of file change
     */
    classifyChange(filename, ext) {
        if (filename.includes('pages/')) {
            return ext === '.html' ? 'page' : 'api';
        }

        if (filename.includes('components/')) {
            return 'component';
        }

        if (filename.includes('core/')) {
            return 'core';
        }

        if (ext === '.css') {
            return 'style';
        }

        if (filename.includes('config') || filename.includes('bunfig')) {
            return 'config';
        }

        return 'generic';
    }

    /**
     * Handle page changes (soft reload)
     */
    handlePageChange(relativePath) {
        this.broadcast({
            type: 'page-update',
            path: relativePath,
            strategy: 'soft-reload',
            preserveSession: true,
            timestamp: Date.now()
        });
    }

    /**
     * Handle component changes (hot swap)
     */
    handleComponentChange(relativePath) {
        this.broadcast({
            type: 'component-update',
            path: relativePath,
            strategy: 'hot-swap',
            componentName: this.extractComponentName(relativePath),
            timestamp: Date.now()
        });
    }

    /**
     * Handle core module changes (full reload required)
     */
    handleCoreChange(relativePath) {
        frameworkLog('log', `[HMR] Core module changed, triggering full reload: ${relativePath}`);

        this.broadcast({
            type: 'core-update',
            path: relativePath,
            strategy: 'full-reload',
            preserveSession: true,
            preserveConnections: true,
            timestamp: Date.now()
        });
    }

    /**
     * Handle style changes (CSS injection)
     */
    handleStyleChange(relativePath) {
        this.broadcast({
            type: 'style-update',
            path: relativePath,
            strategy: 'css-injection',
            timestamp: Date.now()
        });
    }

    /**
     * Handle config changes (server restart)
     */
    handleConfigChange(relativePath) {
        frameworkLog('log', `[HMR] Config changed, server restart required: ${relativePath}`);

        this.broadcast({
            type: 'config-update',
            path: relativePath,
            strategy: 'server-restart',
            timestamp: Date.now()
        });
    }

    /**
     * Handle generic file changes
     */
    handleGenericChange(relativePath) {
        this.broadcast({
            type: 'file-update',
            path: relativePath,
            strategy: 'soft-reload',
            timestamp: Date.now()
        });
    }

    /**
     * Broadcast message to all connected clients
     */
    broadcast(message) {
        const messageStr = JSON.stringify(message);

        for (const client of this.clients) {
            try {
                client.send(messageStr);
            } catch (error) {
                frameworkLog('error', '[HMR] Failed to send to client:', error);
                this.clients.delete(client);
            }
        }
    }

    /**
     * Extract component name from path
     */
    extractComponentName(path) {
        const match = path.match(/components\/([^/]+)\.js$/);
        return match ? match[1] : 'unknown';
    }

    /**
     * Get relative path from project root
     */
    getRelativePath(fullPath) {
        return fullPath.replace(process.cwd() + '/', '');
    }

    /**
     * Generate unique session ID
     */
    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Get preserved session data
     */
    getSessionData(sessionId) {
        return this.sessions.get(sessionId) || {};
    }

    /**
     * Get preserved database connection state
     */
    getConnectionState(connectionId) {
        return this.dbConnections.get(connectionId) || {};
    }

    /**
     * Cleanup watchers on shutdown
     */
    async shutdown() {
        frameworkLog('log', '[HMR] Shutting down...');

        // Close all watchers
        for (const [path, watcher] of this.watchers) {
            watcher.close();
        }
        this.watchers.clear();

        // Close all client connections
        for (const client of this.clients) {
            try {
                client.close();
            } catch (error) {
                // Ignore errors during shutdown
            }
        }
        this.clients.clear();

        // Clear session data
        this.sessions.clear();
        this.dbConnections.clear();

        frameworkLog('log', '[HMR] Shutdown complete');
    }
}

export default EnhancedHMRMiddleware;
