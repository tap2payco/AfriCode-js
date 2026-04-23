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
import {
    AfriCodeError, ValidationError, InvalidUrlError,
    SecurityError, CsrfError, RateLimitError,
    DatabaseError, ComponentError
} from './errors.js';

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
    AfriCodeError,
    ValidationError,
    InvalidUrlError,
    SecurityError,
    CsrfError,
    RateLimitError,
    DatabaseError,
    ComponentError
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
    AfriCodeError,
    ValidationError,
    InvalidUrlError,
    SecurityError,
    CsrfError,
    RateLimitError,
    DatabaseError,
    ComponentError,
    init
};
