/**
 * AfriCode React Interoperability Wrapper
 *
 * Mounts a React component tree inside an AfriCode Web Component's Shadow DOM.
 * This allows teams to embed React views within AfriCode pages without replacing
 * the framework's routing, build, or HMR systems.
 *
 * Usage:
 *   import { AfriReact } from 'africode/components/react.js';
 *   // or use declaratively after registration:
 *   <af-react component="MyReactApp"></af-react>
 *
 * Programmatic mount:
 *   const wrapper = document.querySelector('af-react');
 *   wrapper.mount(MyReactComponent, { someProp: 'value' });
 *
 * @module components/react
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriReact extends AfriCodeComponent {
    static get observedAttributes() {
        return ['component'];
    }

    constructor() {
        super();
        this._root = null;          // React root instance
        this._mountPoint = null;    // DOM node React renders into
        this._component = null;     // The React component function/class
        this._props = {};           // Props passed to the React component
    }

    connectedCallback() {
        super.connectedCallback();

        // Create mount point inside Shadow DOM
        this._mountPoint = document.createElement('div');
        this._mountPoint.setAttribute('data-af-react-root', '');
        this.shadowRoot.appendChild(this._mountPoint);
    }

    disconnectedCallback() {
        // Clean unmount to prevent memory leaks
        this._unmount();
    }

    /**
     * Mount a React component into this wrapper.
     * @param {Function|Object} Component - React component (function or class)
     * @param {Object} [props={}] - Props to pass to the component
     */
    async mount(Component, props = {}) {
        if (!this._mountPoint) {
            console.error('[AfriCode/React] Cannot mount — component not connected to DOM.');
            return;
        }

        this._component = Component;
        this._props = props;

        try {
            const React = await import('react');
            const ReactDOM = await import('react-dom/client');

            // Unmount any previous tree
            this._unmount();

            this._root = ReactDOM.createRoot(this._mountPoint);
            this._root.render(React.createElement(Component, props));
        } catch (err) {
            console.error('[AfriCode/React] Failed to mount React component:', err);
            this._mountPoint.innerHTML = `
                <div style="padding: 12px; border: 1px dashed crimson; border-radius: 6px; color: crimson; font-size: 0.85rem;">
                    React mount failed. Ensure <code>react</code> and <code>react-dom</code> are installed.
                </div>
            `;
        }
    }

    /**
     * Update props on the currently mounted React component.
     * @param {Object} nextProps - New props to merge and re-render with
     */
    async update(nextProps) {
        if (!this._root || !this._component) {
            console.warn('[AfriCode/React] No component mounted — call mount() first.');
            return;
        }
        this._props = { ...this._props, ...nextProps };

        const React = await import('react');
        this._root.render(React.createElement(this._component, this._props));
    }

    /** @private */
    _unmount() {
        if (this._root) {
            try {
                this._root.unmount();
            } catch (e) {
                // Already unmounted or root was invalid
            }
            this._root = null;
        }
    }
}

registerComponent('af-react', AfriReact);
export default AfriReact;
