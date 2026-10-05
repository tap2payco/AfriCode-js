/**
 * AfriCode UI Chip
 *
 * Compact pill element for tags, status chips, and inline metadata.
 * @module components/ui-chip
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUIChip extends AfriCodeComponent {
  static get observedAttributes() {
    return ['variant', 'size', 'dismissible'];
  }

  constructor() {
    super();
    this.render();
  }

  connectedCallback() {
    this.render();
    this._attachListeners();
  }

  attributeChangedCallback() {
    this.render();
    this._attachListeners();
  }

  _attachListeners() {
    const button = this.shadowRoot.querySelector('.chip button');
    if (!button) {return;}
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      this.emit('af-ui-chip-dismiss', {});
    });
  }

  render() {
    const variant = this.getAttribute('variant') || 'neutral';
    const size = this.getAttribute('size') || 'md';
    const dismissible = this.hasAttribute('dismissible');

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: inline-flex; }

        .chip {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          border-radius: 999px;
          padding: ${size === 'sm' ? '0.35rem 0.75rem' : '0.45rem 1rem'};
          font-size: ${size === 'sm' ? '0.75rem' : '0.85rem'};
          font-weight: 600;
          background: #f8fafc;
          color: #0f172a;
          border: 1px solid rgba(15, 23, 42, 0.08);
        }

        .chip.primary { background: #eff6ff; color: #1d4ed8; }
        .chip.success { background: #dcfce7; color: #166534; }
        .chip.warning { background: #fef3c7; color: #92400e; }
        .chip.danger { background: #fee2e2; color: #991b1b; }
        .chip.neutral { background: #f8fafc; color: #0f172a; }

        button {
          border: none;
          background: transparent;
          color: inherit;
          cursor: pointer;
          font-size: 0.95rem;
          padding: 0;
          line-height: 1;
        }
      </style>

      <span class="chip ${variant}">
        <slot></slot>
        ${dismissible ? html`<button aria-label="Remove">×</button>` : ''}
      </span>
    `;
  }
}

registerComponent('af-ui-chip', AfriUIChip);
export default AfriUIChip;
