/**
 * AfriCode Base Component
 * 
 * Abstract base class for all AfriCode Web Components.
 * Provides common utilities and enforces the Shadow DOM pattern.
 * 
 * @module components/base
 */

import { html } from '../core/html.js';

const BaseHTMLElement = globalThis.HTMLElement ?? class {};
const hasConstructableStylesheets = typeof CSSStyleSheet !== 'undefined';

/**
 * Base class for AfriCode components
 * All components extend this to inherit common functionality
 */
export class AfriCodeComponent extends BaseHTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        
        // Native Web Component Error Boundary: intercept child render calls
        const originalRender = this.render;
        if (originalRender && typeof originalRender === 'function') {
            this.render = () => {
                try {
                    originalRender.call(this);
                    this.removeAttribute('has-error');
                } catch (error) {
                    console.error(`[AfriCode] Rendering error in <${this.localName}>:`, error);
                    this.setAttribute('has-error', 'true');
                    this.shadowRoot.innerHTML = `
                       <style>
                         .af-local-error {
                           padding: 1rem;
                           border: 1px dashed rgba(220, 20, 60, 0.4);
                           border-radius: 4px;
                           color: #DC143C;
                           font-family: 'Inter', system-ui, sans-serif;
                           font-size: 0.85rem;
                           display: flex;
                           align-items: center;
                           gap: 8px;
                           background: rgba(220, 20, 60, 0.05);
                         }
                       </style>
                       <div class="af-local-error">
                          <span aria-hidden="true">⚠️</span>
                          <span>Failed to render</span>
                       </div>
                    `;
                    this.emit('af-component-error', { 
                       component: this.localName, 
                       message: error.message,
                       stack: error.stack 
                    });
                }
            };
        }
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
     * Global stylesheets injected by adapters (e.g. Tailwind, custom design systems).
     * Each entry must be a CSSStyleSheet instance.
     * Usage: AfriCodeComponent.injectGlobalSheet(sheet)
     * @type {CSSStyleSheet[]}
     */
    static globalSheets = [];

    /**
     * Inject a global CSSStyleSheet into every AfriCode component's Shadow DOM.
     * This is the primary integration point for external CSS frameworks like Tailwind.
     * @param {CSSStyleSheet} sheet - A Constructable Stylesheet instance
     */
    static injectGlobalSheet(sheet) {
        if (!hasConstructableStylesheets) {
            return;
        }

        if (!(sheet instanceof CSSStyleSheet)) {
            return;
        }
        if (!AfriCodeComponent.globalSheets.includes(sheet)) {
            AfriCodeComponent.globalSheets.push(sheet);
        }
    }

    /**
     * Load shared Africanity styles into Shadow DOM.
     * Optimized to fetch only once per session.
     * Also adopts any globally injected sheets (e.g. Tailwind utilities).
     */
    async loadStyles(css = '') {
        const styleUrl = '/styles/africanity.css';
        if (!this.shadowRoot) {
            return;
        }

        const canAdoptStyleSheets = hasConstructableStylesheets && 'adoptedStyleSheets' in this.shadowRoot;
        const sourceKey = typeof css === 'string' && css.length > 0 ? css : styleUrl;
        const stylesheetText = typeof css === 'string' && css.length > 0 ? css : null;

        // 1. Check cache first
        if (AfriCodeComponent.styleCache.has(sourceKey)) {
            const cached = AfriCodeComponent.styleCache.get(sourceKey);
            if (canAdoptStyleSheets) {
                this.shadowRoot.adoptedStyleSheets = [
                    cached,
                    ...AfriCodeComponent.globalSheets
                ];
            } else {
                this._applyFallbackStyle(cached?.cssText || cached?.text || cached || '');
            }
            return;
        }

        // 2. Fetch if not cached (Single Request)
        try {
            let resolvedCss = stylesheetText;

            if (!resolvedCss) {
                const response = await fetch(styleUrl);
                if (!response.ok) {
                    throw new Error(`Unable to load stylesheet: ${response.status}`);
                }
                resolvedCss = await response.text();
            }

            if (canAdoptStyleSheets) {
                const styleSheet = new CSSStyleSheet();
                styleSheet.replaceSync(resolvedCss);

                // Cache it
                AfriCodeComponent.styleCache.set(sourceKey, styleSheet);

                // Apply core + any global sheets
                this.shadowRoot.adoptedStyleSheets = [
                    styleSheet,
                    ...AfriCodeComponent.globalSheets
                ];
                return;
            }

            this._applyFallbackStyle(resolvedCss);
            AfriCodeComponent.styleCache.set(sourceKey, { text: resolvedCss });
        } catch (err) {
            this._applyFallbackStyle(stylesheetText || '');
        }
    }

    _applyFallbackStyle(css) {
        if (!this.shadowRoot) {
            return;
        }

        let style = this.shadowRoot.querySelector('style[data-africode-core-styles]');
        if (!style) {
            style = document.createElement('style');
            style.setAttribute('data-africode-core-styles', '');
            this.shadowRoot.prepend(style);
        }

        style.textContent = css;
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
    if (typeof customElements === 'undefined') {
        return;
    }

    if (!customElements.get(name)) {
        customElements.define(name, component);
    }
}

export { html };
export default { AfriCodeComponent, registerComponent, html };
