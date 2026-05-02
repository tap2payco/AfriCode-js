/**
 * AfriCode v5.0.0 - Autonomous Framework Entry Point
 * African-centric full-stack framework with AI safety and fintech compliance
 */

import { createReactiveState, subscribe, createSignal, createEffect } from '../core/state.js';
import { store, actions } from '../core/store.js';
import patterns from '../core/patterns.js';
import * as motion from '../core/motion.js';
import { hydrate } from '../core/hydration.js';
import { html, Layout } from '../core/html.js';
import { schemas, Validation, rules, afri, AfriFieldBuilder, normalizeInput, buildSchema } from '../core/validation.js';
import { createFramework, getConfig } from '../core/config.js';
import {
    AfriCodeError, ValidationError, InvalidUrlError,
    SecurityError, CsrfError, RateLimitError,
    DatabaseError, ComponentError
} from '../core/errors.js';

// v5.0.0 autonomous features
import { initA2UI, A2UIRenderer, A2UIProtocol } from '../core/a2ui.js';
import { NIDAClient, TIPSClient, AMLComplianceEngine, ComplianceMiddleware } from '../core/compliance.js';
import { initBunRuntime, HotReloadEngine, BunHTTPServer, BunDatabase, PerformanceMonitor } from '../core/bun-runtime.js';
import { EnhancedHMRMiddleware } from '../core/enhanced-hmr.js';
import { A2uiSchemaManager } from '../core/a2ui-schema-manager.js';
import { LipaNambaJourney } from '../core/lipa-namba-journey.js';

import { componentMap as coreMap } from '../components/index.js';

/**
 * AfriCode Framework Class
 * Autonomous application lifecycle management
 */
export class AfriCode {
    private config: any;
    private server?: BunHTTPServer;
    private hmr?: EnhancedHMRMiddleware;
    private schemaManager?: A2uiSchemaManager;

    constructor(config: {
        port?: number;
        pagesDir?: string;
        publicDir?: string;
        enableHMR?: boolean;
        enableA2UI?: boolean;
        fintechCompliance?: boolean;
    } = {}) {
        this.config = {
            port: 3000,
            pagesDir: 'pages',
            publicDir: 'public',
            enableHMR: true,
            enableA2UI: true,
            fintechCompliance: true,
            ...config
        };
    }

    /**
     * Initialize the autonomous framework
     */
    async initialize(): Promise<void> {
        console.log('🚀 Initializing AfriCode v5.0.0...');

        // Initialize Bun runtime
        await initBunRuntime();

        // Initialize A2UI schema manager
        if (this.config.enableA2UI) {
            this.schemaManager = new A2uiSchemaManager();
            await this.schemaManager.generateManifest();
        }

        // Initialize HMR if enabled
        if (this.config.enableHMR) {
            this.hmr = new EnhancedHMRMiddleware({
                port: this.config.port + 1,
                watchPaths: [this.config.pagesDir, 'components', 'core']
            });
        }

        console.log('✅ AfriCode initialized successfully');
    }

    /**
     * Start the autonomous server
     */
    async start(): Promise<void> {
        await this.initialize();

        // Create HTTP server with file-based routing
        this.server = new BunHTTPServer({
            port: this.config.port,
            pagesDir: this.config.pagesDir,
            publicDir: this.config.publicDir,
            middleware: [
                this.config.fintechCompliance ? new ComplianceMiddleware() : null,
                this.hmr
            ].filter(Boolean)
        });

        // Start HMR if enabled
        if (this.hmr) {
            await this.hmr.initialize(this.server);
        }

        await this.server.start();
        console.log(`🌐 Server running on http://localhost:${this.config.port}`);
    }

    /**
     * Stop the framework
     */
    async stop(): Promise<void> {
        if (this.server) {
            await this.server.stop();
        }
        if (this.hmr) {
            await this.hmr.shutdown();
        }
        console.log('🛑 AfriCode stopped');
    }
}

/**
 * Utility to initialize the full framework (legacy compatibility)
 */
export function init(projectComponentMap: Record<string, any> = {}): void {
    if (typeof window !== 'undefined') {
        console.log('🌍 AfriCode SDK Initialized (Zero-Config Mode)');

        // Merge project map with core map
        const finalMap = { ...coreMap, ...projectComponentMap };

        if (Object.keys(finalMap).length > 0) {
            hydrate(finalMap);
        }
    }
}

// Core exports
export {
    createReactiveState,
    subscribe,
    createSignal,
    createEffect,
    store,
    actions,
    patterns,
    motion,
    hydrate,
    html,
    Layout,
    schemas,
    Validation,
    rules,
    afri,
    AfriFieldBuilder,
    normalizeInput,
    buildSchema,
    createFramework,
    getConfig,
    AfriCodeError,
    ValidationError,
    InvalidUrlError,
    SecurityError,
    CsrfError,
    RateLimitError,
    DatabaseError,
    ComponentError
};

// v5.0.0 autonomous exports
export {
    initA2UI,
    A2UIRenderer,
    A2UIProtocol,
    NIDAClient,
    TIPSClient,
    AMLComplianceEngine,
    ComplianceMiddleware,
    initBunRuntime,
    HotReloadEngine,
    BunHTTPServer,
    BunDatabase,
    PerformanceMonitor,
    EnhancedHMRMiddleware,
    A2uiSchemaManager,
    LipaNambaJourney
};

// Component exports
export { componentMap as components } from '../components/index.js';

// Re-export for convenience
export default AfriCode;