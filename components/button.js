/**
 * AfriCode Button Component
 * 
 * Versatile button with multiple variants, sizes, and cultural themes.
 * Suitable for: E-commerce, Healthcare, Education, Finance, Government
 * 
 * @module components/button
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriButton extends AfriCodeComponent {
    static get observedAttributes() {
        return ['variant', 'size', 'theme', 'disabled', 'loading', 'icon', 'aria-label'];
    }

    constructor() {
        super();
        this.render();
    }

    connectedCallback() {
        const button = this.shadowRoot.querySelector('button');
        button?.addEventListener('click', (e) => {
            if (this.hasAttribute('disabled') || this.hasAttribute('loading')) {
                e.preventDefault();
                return;
            }
            this.emit('af-click', { originalEvent: e });
        });
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const variant = this.getAttribute('variant') || 'primary';
        const size = this.getAttribute('size') || 'md';
        const theme = this.getAttribute('theme') || 'tanzania';
        const isDisabled = this.hasAttribute('disabled');
        const isLoading = this.hasAttribute('loading');
        const icon = this.getAttribute('icon');
        const ariaLabel = this.getAttribute('aria-label');

        const themes = {
            tanzania: { primary: '#1EB53A', accent: '#FCD116', text: '#FFFFFF' },
            maasai: { primary: '#FF0000', accent: '#8B0000', text: '#FFFFFF' },
            ndebele: { primary: '#4169E1', accent: '#FFD700', text: '#FFFFFF' },
            ocean: { primary: '#00A3DD', accent: '#0077BE', text: '#FFFFFF' }
        };

        const t = themes[theme] || themes.tanzania;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
        }

        button {
          font-family: 'Inter', system-ui, sans-serif;
          font-weight: 600;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 200ms ease-out;
          position: relative;
          overflow: hidden;
        }

        /* Sizes */
        .size-sm { padding: 5px 13px; font-size: 13px; }
        .size-md { padding: 8px 21px; font-size: 15px; }
        .size-lg { padding: 13px 34px; font-size: 17px; }

        /* Variants */
        .variant-primary {
          background: ${t.primary};
          color: ${t.text};
        }
        .variant-primary:hover:not(:disabled) {
          filter: brightness(1.1);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }

        .variant-secondary {
          background: transparent;
          color: ${t.primary};
          border: 2px solid ${t.primary};
        }
        .variant-secondary:hover:not(:disabled) {
          background: ${t.primary};
          color: ${t.text};
        }

        .variant-ghost {
          background: transparent;
          color: ${t.primary};
        }
        .variant-ghost:hover:not(:disabled) {
          background: rgba(0,0,0,0.05);
        }

        .variant-gradient {
          background: linear-gradient(135deg, ${t.primary} 0%, ${t.accent} 100%);
          color: ${t.text};
        }
        .variant-gradient:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.25);
        }

        /* States */
        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:active:not(:disabled) {
          transform: translateY(0);
        }

        /* Loading spinner */
        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid transparent;
          border-top-color: currentColor;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Icon */
        .icon {
          font-size: 1.1em;
        }
      </style>

      <button 
        class="variant-${variant} size-${size}"
        ${isDisabled ? 'disabled' : ''}
        ${ariaLabel ? `aria-label="${ariaLabel}"` : ''}
        ${isLoading ? 'aria-busy="true"' : ''}
      >
        ${isLoading ? '<span class="spinner"></span>' : ''}
        ${icon && !isLoading ? `<span class="icon">${icon}</span>` : ''}
        <slot></slot>
      </button>
    `;
    }
}

registerComponent('af-button', AfriButton);
export default AfriButton;
