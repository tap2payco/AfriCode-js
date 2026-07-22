/**
 * AfriCode Browser SDK
 * Client-side only entry point. Does not include server-only APIs.
 * 
 * Use this for Bun.build({ target: 'browser' })
 * Use the full sdk.js for server/SSR contexts
 * 
 * Philosophy: Browser-safe, tree-shakeable, zero server APIs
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
import {
    AfriCodeError, ValidationError, InvalidUrlError,
    SecurityError, CsrfError, RateLimitError,
    DatabaseError, ComponentError
} from './errors.js';

// v5.0.0 Browser-safe exports (A2UI protocol)
import { initA2UI, A2UIRenderer, A2UIProtocol } from './a2ui.js';

import { componentMap as coreMap } from '../components/index.js';

// Utility to initialize the browser framework
export function init(projectComponentMap = {}) {
    if (typeof window !== 'undefined') {
        console.log('🌍 AfriCode Browser SDK Initialized');

        // Merge project map with core map
        const finalMap = { ...coreMap, ...projectComponentMap };

        if (Object.keys(finalMap).length > 0) {
            hydrate(finalMap);
        }
    }
}

// Browser-safe grouped exports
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
    ComponentError
};

// Browser-only exports (A2UI for AI-safe rendering)
export {
    initA2UI,
    A2UIRenderer,
    A2UIProtocol
};

// Default Export (Browser-safe)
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
    initA2UI,
    A2UIRenderer,
    A2UIProtocol,
    init
};
