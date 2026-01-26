/**
 * AfriCode SDK
 * The unified entry point for the AfriCode Framework.
 */

import { createReactiveState, subscribe, createSignal, createEffect } from './state.js';
import { store, actions } from './store.js';
import * as patterns from './patterns.js';
import * as motion from './motion.js';
import * as components from '../components/index.js';
import { html, Layout } from './html.js';

// Utility to initialize the full framework
function init() {
    if (typeof window !== 'undefined') {
        console.log('🌍 AfriCode SDK Initialized');
        // Components are auto-registered upon import
    }
}

// Named exports
export {
    createReactiveState,
    subscribe,
    createSignal,
    createEffect,
    store,
    actions,
    patterns,
    motion,
    components,
    html,
    Layout,
    init
};

// Default Export
export default {
    state: { createReactiveState, subscribe, createSignal, createEffect },
    store,
    actions,
    patterns,
    motion,
    components,
    html,
    Layout,
    init
};
