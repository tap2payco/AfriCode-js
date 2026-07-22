/**
 * AfriCode UI Button
 *
 * A shadcn-style button component with variant and size options.
 * Works well with Tailwind-style theming and Shadow DOM.
 *
 * @module components/ui-button
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUIButton extends AfriCodeComponent {
  static get observedAttributes() {
    return ['variant', 'size', 'disabled', 'loading', 'full-width', 'aria-label'];
  }

  constructor() {
    super();
    this.render();
  }

  connectedCallback() {
    const button = this.shadowRoot.querySelector('button');
    button?.addEventListener('click', (event) => {
      if (this.hasAttribute('disabled') || this.hasAttribute('loading')) {
        event.preventDefault();
        return;
      }
      this.emit('af-ui-button-click', { originalEvent: event });
    });
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const variant = this.getAttribute('variant') || 'primary';
    const size = this.getAttribute('size') || 'md';
    const isDisabled = this.hasAttribute('disabled');
    const isLoading = this.hasAttribute('loading');
    const ariaLabel = this.getAttribute('aria-label') || '';

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: inline-block; }

        button {
          all: unset;
          box-sizing: border-box;
          min-height: 42px;
          padding: 0 18px;
          border-radius: 999px;
          font-family: 'Inter', system-ui, sans-serif;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
          text-decoration: none;
          border: 1px solid transparent;
          user-select: none;
          white-space: nowrap;
        }

        :host([full-width]) button { width: 100%; }

        button.primary {
          background: #2563eb;
          color: #fff;
          box-shadow: 0 8px 24px rgba(37, 99, 235, 0.24);
        }

        button.primary:hover:not(:disabled) {
          transform: translateY(-1px);
          background: #1d4ed8;
        }

        button.secondary {
          background: #f8fafc;
          color: #1f2937;
          border-color: #cbd5e1;
        }

        button.secondary:hover:not(:disabled) {
          background: #e2e8f0;
        }

        button.ghost {
          background: transparent;
          color: #0f172a;
        }

        button.ghost:hover:not(:disabled) {
          background: rgba(15, 23, 42, 0.05);
        }

        button.link {
          background: transparent;
          color: #2563eb;
          box-shadow: none;
          padding: 0;
          border-radius: 0;
        }

        button.link:hover:not(:disabled) {
          text-decoration: underline;
        }

        button.size-sm { min-height: 34px; padding: 0 14px; font-size: 0.85rem; }
        button.size-md { min-height: 42px; padding: 0 18px; font-size: 0.95rem; }
        button.size-lg { min-height: 50px; padding: 0 22px; font-size: 1rem; }

        button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid currentColor;
          border-bottom-color: transparent;
          border-radius: 999px;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      </style>

      <button
        class="${variant} ${size}"
        ${isDisabled ? 'disabled' : ''}
        ${ariaLabel ? `aria-label="${ariaLabel}"` : ''}
        ${isLoading ? 'aria-busy="true"' : ''}
      >
        ${isLoading ? html`<span class="spinner"></span>` : ''}
        <slot></slot>
      </button>
    `;
  }
}

registerComponent('af-ui-button', AfriUIButton);
export default AfriUIButton;
