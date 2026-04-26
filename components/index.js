/**
 * Component Registry (Islands Map)
 * 
 * Instead of statically importing all components (monolithic bundle),
 * we export a map for lazy hydration.
 */

export { AfriCodeComponent } from './base.js';
export { AfriErrorBoundary } from './error-boundary.js';

// Map of Tag Name -> Dynamic Import
export const componentMap = {
    // Core UI
    'af-button': () => import('./button.js'),
    'af-card': () => import('./card.js'),
    'af-navbar': () => import('./navbar.js'),
    'af-input': () => import('./input.js'),
    'af-alert': () => import('./alert.js'),
    'af-grid': () => import('./grid.js'),
    'af-section': () => import('./section.js'),
    'af-icon': () => import('./icon.js'),

    // Enterprise
    'af-accordion': () => import('./accordion.js'),
    'af-hero': () => import('./hero.js'),
    'af-table': () => import('./table.js'),
    'af-modal': () => import('./modal.js'),
    'af-tabs': () => import('./tabs.js'),
    'af-sidebar': () => import('./sidebar.js'),
    'af-dropdown': () => import('./dropdown.js'),
    'af-select': () => import('./select.js'),
    'af-form': () => import('./form.js'),
    'af-tooltip': () => import('./tooltip.js'),
    'af-toast': () => import('./toast.js'),

    // Feedback & Display
    'af-badge': () => import('./badge.js'),
    'af-avatar': () => import('./avatar.js'),
    'af-progress': () => import('./progress.js'),
    'af-loader': () => import('./loader.js'),
    'af-skeleton': () => import('./skeleton.js'),
    'af-divider': () => import('./divider.js'),

    // Cultural
    'af-kanga-card': () => import('./kanga-card.js'),
    'af-cultural-card': () => import('./cultural-card.js'),
    'af-pattern-showcase': () => import('./pattern-showcase.js'),
    'af-language-switcher': () => import('./language-switcher.js'),

    // Auth
    'af-auth': () => import('./auth.js'),

    // Interoperability
    'af-react': () => import('./react.js'),

    // Theming
    'af-theme-toggle': () => import('./theme-toggle.js'),
};

export default componentMap;
