/**
 * AfriCode SDK
 * The unified entry point for the AfriCode Framework.
 *
 * Philosophy: Strict by default. Convenient by composition. Secure early.
 */

import { createReactiveState, subscribe, createSignal, createEffect } from './state.js';
import { store, actions } from './store.js';
import patterns from './patterns.js';
import * as motion from './motion.js';
import { hydrate } from './hydration.js';
import { html, Layout } from './html.js';
import { schemas, Validation, rules, afri, AfriFieldBuilder, normalizeInput, buildSchema } from './validation.js';
import { createFramework, getConfig } from './config.js';
import { getRequestIdentity, parseCookieHeader, createSessionId, SESSION_COOKIE_NAME } from './request-identity.js';
import { sessionStore } from './session-store.js';
import { actions as runtimeActions } from './actions.js';
import { MiddlewareManager, loggerMiddleware, authMiddleware } from './middleware.js';
import * as requestAnalytics from './request-analytics.js';
import {
    AfriCodeError, ValidationError, InvalidUrlError,
    SecurityError, CsrfError, RateLimitError,
    DatabaseError, ComponentError
} from './errors.js';

// v5.0.0 additions
import { initA2UI, A2UIRenderer, A2UIProtocol } from './a2ui.js';
import { NIDAClient, TIPSClient, AMLComplianceEngine, ComplianceMiddleware } from './compliance.js';
import { initBunRuntime, HotReloadEngine, BunHTTPServer, BunDatabase, PerformanceMonitor } from './bun-runtime.js';

import { componentMap as coreMap } from '../components/index.js';

// Utility to initialize the full framework
export function init(projectComponentMap = {}) {
    if (typeof window !== 'undefined') {
        console.log('🌍 AfriCode SDK Initialized (Zero-Config Mode)');

        // Merge project map with core map
        const finalMap = { ...coreMap, ...projectComponentMap };

        if (Object.keys(finalMap).length > 0) {
            hydrate(finalMap);
        }
    }
}

// Grouped exports for cleaner access
export {
    createReactiveState,
    subscribe,
    createSignal,
    createEffect
} from './state.js';

export {
    store,
    actions,
    patterns,
    motion,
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
    getRequestIdentity,
    parseCookieHeader,
    createSessionId,
    SESSION_COOKIE_NAME,
    sessionStore,
    runtimeActions,
    MiddlewareManager,
    loggerMiddleware,
    authMiddleware,
    AfriCodeError,
    ValidationError,
    InvalidUrlError,
    SecurityError,
    CsrfError,
    RateLimitError,
    DatabaseError,
    ComponentError,
    requestAnalytics
};

// v5.0.0 exports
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
    PerformanceMonitor
};

// Default Export
export default {
    createReactiveState,
    subscribe,
    createSignal,
    createEffect,
    store,
    actions,
    patterns,
    motion,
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
    getRequestIdentity,
    parseCookieHeader,
    createSessionId,
    SESSION_COOKIE_NAME,
    sessionStore,
    runtimeActions,
    MiddlewareManager,
    loggerMiddleware,
    authMiddleware,
    AfriCodeError,
    ValidationError,
    InvalidUrlError,
    SecurityError,
    CsrfError,
    RateLimitError,
    DatabaseError,
    ComponentError,
    requestAnalytics,
    init
};
