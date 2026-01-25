/**
 * AfriCode Global Store
 * 
 * Centralized state container for the application UI.
 * Powered by the core reactive engine.
 * 
 * @module core/store
 */

import { createReactiveState } from './state.js';

// Initial default state
const initialState = {
    ui: {
        sidebarCollapsed: false,
        theme: 'dark', // 'dark', 'light', 'system'
        activePage: 'home'
    },
    user: {
        name: 'Guest',
        permissions: []
    },
    config: {
        animationsEnabled: true,
        soundEnabled: false
    }
};

// Create the global store
export const store = createReactiveState(initialState);

// Actions (Helper functions to modify state)
export const actions = {
    toggleSidebar(collapsed) {
        if (typeof collapsed === 'boolean') {
            store.ui.sidebarCollapsed = collapsed;
        } else {
            store.ui.sidebarCollapsed = !store.ui.sidebarCollapsed;
        }
    },

    setTheme(theme) {
        if (['dark', 'light', 'system'].includes(theme)) {
            store.ui.theme = theme;
            // You could add side-effects here like updating document class
        }
    },

    setActivePage(pageName) {
        store.ui.activePage = pageName;
    }
};

export default { store, actions };
