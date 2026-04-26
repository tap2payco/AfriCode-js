/**
 * AfriCode React State Bridge
 *
 * A React hook that subscribes to an AfriCode reactive state proxy
 * and triggers re-renders when the observed state changes.
 *
 * This bridges AfriCode's Proxy-based reactivity with React's
 * component lifecycle without requiring React Context to pierce
 * the Shadow DOM boundary.
 *
 * @module adapters/useAfriCodeStore
 *
 * @example
 * import { useAfriCodeStore } from 'africode/adapters/useAfriCodeStore.js';
 * import { appState } from '../state.js'; // an AfriCode reactive state
 *
 * function Counter() {
 *     const state = useAfriCodeStore(appState);
 *     return <p>Count: {state.count}</p>;
 * }
 */

import { useState, useEffect, useRef } from 'react';
import { subscribe } from '../core/state.js';

/**
 * React hook: subscribe to an AfriCode reactive state proxy.
 *
 * @param {Proxy} state - An AfriCode reactive state created with createReactiveState()
 * @param {Function} [selector] - Optional selector to pick a slice of state
 * @returns {Object} A snapshot of the state (triggers re-render on change)
 */
export function useAfriCodeStore(state, selector) {
    const [, forceUpdate] = useState(0);
    const stateRef = useRef(state);

    useEffect(() => {
        const unsubscribe = subscribe(stateRef.current, () => {
            forceUpdate(n => n + 1);
        });
        return unsubscribe;
    }, []);

    if (typeof selector === 'function') {
        return selector(state);
    }

    return state;
}

export default useAfriCodeStore;
