/**
 * Showcase Site Component Registry
 * 
 * Imports the core framework's component map and merges
 * any showcase-only components. This prevents shadowing
 * core components with stale local copies.
 */

import { componentMap as coreMap } from 'africode/components';

// Showcase-only components (not part of core framework)
const localMap = {
    'af-model-viewer': () => import('./af-model-viewer.js'),
};

// Merge: core first, local overrides
export const componentMap = { ...coreMap, ...localMap };

export default componentMap;
