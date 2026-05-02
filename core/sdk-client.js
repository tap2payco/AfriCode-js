/**
 * AfriCode Client SDK
 * Browser-safe entry point for client-side bundling
 *
 * This excludes server-side code like database, auth, and server utilities
 * that can't be bundled for browser use.
 */

import { createReactiveState, subscribe, createSignal, createEffect } from './state.js';
import { store, actions } from './store.js';
import patterns from './patterns.js';
import * as motion from './motion.js';
import { hydrate } from './hydration.js';
import { html, Layout } from './html.js';

import { componentMap as coreMap } from '../components/index.js';

// Utility to initialize the client-side framework
export function init(projectComponentMap = {}) {
    if (typeof window !== 'undefined') {
        console.log('🌍 AfriCode Client SDK Initialized (Zero-Config Mode)');

        // Merge project map with core map
        const finalMap = { ...coreMap, ...projectComponentMap };

        if (Object.keys(finalMap).length > 0) {
            hydrate(finalMap);
        }
    }
}

// Grouped exports for cleaner access (client-safe only)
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
    Layout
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
    init
};