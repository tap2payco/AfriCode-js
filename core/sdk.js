/**
 * AfriCode SDK
 * The unified entry point for the AfriCode Framework.
 * 
 * Exports:
 * - State Management (Reactive Engine)
 * - Global Store
 * - Pattern Generation Engine
 * - Rhythmic Motion (Animations)
 * - All UI Components
 */

import { createReactiveState, subscribe, createSignal, createEffect } from './state.js';
import { store, actions } from './store.js';
import * as patterns from './patterns.js';
import * as motion from './motion.js';
import * as components from '../components/index.js';

// Utility to initialize the full framework (e.g. from a CDN script tag)
function init() {
    if (typeof window !== 'undefined') {
        console.log('🌍 AfriCode SDK Initialized');
        // Components are auto-registered upon import in 'components/index.js'
    }
}

// Named exports for Tree Shaking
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
    init
};

// Default Export for simple imports
export default {
    state: { createReactiveState, subscribe, createSignal, createEffect },
    store,
    actions,
    patterns,
    motion,
    components,
    init
};
