export * from './state.js';
export * from './store.js';
export * from './patterns.js';
export * from './motion.js';
export * from './html.js'; // Export the new HTML engine

// Auto-register components if in browser
if (typeof window !== 'undefined') {
    import('../components/index.js');
}
