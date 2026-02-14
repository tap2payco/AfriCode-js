/**
 * Component Registry (Islands Map)
 * 
 * Instead of statically importing all components (monolithic bundle),
 * we export a map for lazy hydration.
 */

// Map of Tag Name -> Dynamic Import
export const componentMap = {
    // Core
    'af-button': () => import('./button.js'),
    'af-card': () => import('./card.js'),
    'af-navbar': () => import('./navbar.js'),
    'af-input': () => import('./input.js'),
    'af-alert': () => import('./alert.js'),

    // Enterprise
    'af-accordion': () => import('./accordion.js'),
    'af-hero': () => import('./hero.js'),
    'af-table': () => import('./table.js'),
    'af-modal': () => import('./modal.js'),

    // Cultural
    'af-kanga-card': () => import('./kanga-card.js'),
    'af-cultural-card': () => import('./cultural-card.js'),
};

export default componentMap;
