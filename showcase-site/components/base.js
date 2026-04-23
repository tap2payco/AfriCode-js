/**
 * AfriCode Base Component
 * 
 * Abstract base class for all AfriCode Web Components.
 * Provides common utilities and enforces the Shadow DOM pattern.
 * 
 * @module components/base
 */

/**
 * Base class for AfriCode components
 * All components extend this to inherit common functionality
 */
export class AfriCodeComponent extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    /**
     * Component lifecycle - connected to DOM
     * Empty base implementation to support super calls in subclasses.
     */
    connectedCallback() { }

    /**
     * Load shared Africanity styles into Shadow DOM
     */
    // Static cache for Constructable Stylesheets to prevent fetch waterfall
    static styleCache = new Map();

    /**
     * Load shared Africanity styles into Shadow DOM
     * Optimized to fetch only once per session.
     */
    async loadStyles() {
        // Smarter pathing: Try local path first, fallback to node_modules if needed
        const styleUrl = '/styles/africanity.css';

        // Internal helper to check if path exists or should be adjusted
        // In browser context, we can check window.AFRICODE_STYLE_SETTING if we had one
        // For now, we try to detect if we're in a common dev environment

        // 1. Check cache first
        if (AfriCodeComponent.styleCache.has(styleUrl)) {
            this.shadowRoot.adoptedStyleSheets = [AfriCodeComponent.styleCache.get(styleUrl)];
            return;
        }

        // 2. Fetch if not cached (Single Request)
        try {
            const response = await fetch(styleUrl);
            const css = await response.text();

            const styleSheet = new CSSStyleSheet();
            styleSheet.replaceSync(css);

            // Cache it
            AfriCodeComponent.styleCache.set(styleUrl, styleSheet);

            // Apply
            this.shadowRoot.adoptedStyleSheets = [styleSheet];
        } catch (err) {
            console.warn('AfriCode: Failed to load core styles', err);
        }
    }

    /**
     * Get Fibonacci spacing value
     * @param {number} index - Fibonacci sequence index (1,2,3,5,8,13,21,34,55)
     * @returns {string} CSS variable reference
     */
    spacing(index) {
        return `var(--space-${index})`;
    }

    /**
     * Create element with classes and attributes
     * @param {string} tag - HTML tag name
     * @param {Object} options - Element options
     * @returns {HTMLElement}
     */
    createElement(tag, { classes = [], attributes = {}, text = '' } = {}) {
        const el = document.createElement(tag);
        if (classes.length) {el.classList.add(...classes);}
        Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
        if (text) {el.textContent = text;}
        return el;
    }

    /**
     * Emit a custom event
     * @param {string} name - Event name
     * @param {*} detail - Event detail data
     */
    emit(name, detail) {
        this.dispatchEvent(new CustomEvent(name, {
            detail,
            bubbles: true,
            composed: true
        }));
    }
}

/**
 * Register a component with the Custom Elements registry
 * @param {string} name - Component tag name (must include hyphen)
 * @param {typeof HTMLElement} component - Component class
 */
export function registerComponent(name, component) {
    if (!customElements.get(name)) {
        customElements.define(name, component);
    }
}

export default { AfriCodeComponent, registerComponent };
