import { AfriCodeComponent, registerComponent } from './base.js';

/**
 * AfriCode Error Boundary Component
 * 
 * Native Web Component implementation of an error boundary.
 * Listens for 'af-component-error' events bubbling up from children.
 * Gracefully displays a localized fallback UI.
 * 
 * @module components/error-boundary
 */
export class AfriErrorBoundary extends AfriCodeComponent {
    static get observedAttributes() {
        return ['theme', 'fallback-message'];
    }

    constructor() {
        super();
        this._hasError = false;
        this._errorDetail = null;
        this.render();
    }

    connectedCallback() {
        // Listen for internal errors bubbling up from custom AfriCode children
        this.addEventListener('af-component-error', this._handleError.bind(this));
    }

    disconnectedCallback() {
        this.removeEventListener('af-component-error', this._handleError.bind(this));
    }

    _handleError(e) {
        // Prevent it from bubbling further up and crashing higher boundaries
        e.stopPropagation();
        
        this._hasError = true;
        this._errorDetail = e.detail;
        
        console.warn('[AfriCode Boundary] Caught error:', this._errorDetail);
        this.render();
    }

    reset() {
        this._hasError = false;
        this._errorDetail = null;
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const theme = this.getAttribute('theme') || 'tanzania';
        const fallbackMessage = this.getAttribute('fallback-message') || 'A part of this page failed to load.';

        // Use appropriate semantic warning colors depending on culture theme
        const themes = {
            tanzania: { bg: '#FFF9E6', border: '#FCD116', text: '#5A4A00' },
            maasai: { bg: '#FFEEEE', border: '#FF0000', text: '#8B0000' },
            ndebele: { bg: '#EBF0FF', border: '#4169E1', text: '#002B5C' },
            ocean: { bg: '#E6FAFF', border: '#00A3DD', text: '#004A66' }
        };

        const t = themes[theme] || themes.tanzania;

        if (this._hasError) {
            this.shadowRoot.innerHTML = `
                <style>
                    :host { display: block; width: 100%; font-family: 'Inter', system-ui, sans-serif; }
                    .boundary-error {
                        background: ${t.bg};
                        border-left: 4px solid ${t.border};
                        color: ${t.text};
                        padding: 16px 20px;
                        border-radius: 4px;
                        margin: 12px 0;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                    }
                    .boundary-header {
                        display: flex;
                        align-items: center;
                        gap: 12px;
                        font-weight: 600;
                        margin-bottom: 8px;
                        font-size: 16px;
                    }
                    .boundary-message {
                        font-size: 14px;
                        opacity: 0.9;
                        margin-bottom: 12px;
                    }
                    .boundary-dev-detail {
                        font-family: monospace;
                        font-size: 12px;
                        background: rgba(0,0,0,0.05);
                        padding: 8px;
                        border-radius: 4px;
                        overflow-x: auto;
                        white-space: pre-wrap;
                    }
                    .boundary-action {
                        margin-top: 12px;
                    }
                    button {
                        background: transparent;
                        border: 1px solid ${t.border};
                        color: ${t.text};
                        padding: 6px 12px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-weight: 500;
                        transition: background 0.2s;
                    }
                    button:hover {
                        background: rgba(0,0,0,0.05);
                    }
                </style>
                <div class="boundary-error" role="alert">
                    <div class="boundary-header">
                        <span aria-hidden="true">🔄</span>
                        <span>Component Recovery</span>
                    </div>
                    <div class="boundary-message">${fallbackMessage}</div>
                    
                    ${this._errorDetail ? `
                    <div class="boundary-dev-detail">
                        <code>&lt;${this._errorDetail.component}&gt;: ${this._errorDetail.message}</code>
                    </div>
                    ` : ''}

                    <div class="boundary-action">
                        <button id="retry-btn">Try Again</button>
                    </div>
                </div>
            `;
            
            // Re-bind retry logic
            this.shadowRoot.getElementById('retry-btn').addEventListener('click', () => {
                this.reset();
            });
            return;
        }

        // If no error, just passthrough the light DOM via slots
        this.shadowRoot.innerHTML = `
            <style>:host { display: block; }</style>
            <slot></slot>
        `;
    }
}

registerComponent('af-error-boundary', AfriErrorBoundary);
export default AfriErrorBoundary;
