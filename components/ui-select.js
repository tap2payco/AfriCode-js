/**
 * AfriCode UI Select
 *
 * A styled select component with label support and custom appearance.
 * @module components/ui-select
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUISelect extends AfriCodeComponent {
  static get observedAttributes() {
    return ['label', 'placeholder', 'disabled', 'error'];
  }

  constructor() {
    super();
    this.render();
  }

  connectedCallback() {
    this._attachListeners();
    this.loadStyles();
  }

  attributeChangedCallback() {
    this.render();
    this._attachListeners();
  }

  _attachListeners() {
    const select = this.shadowRoot.querySelector('select');
    if (!select) {return;}
    select.addEventListener('change', () => {
      this.emit('af-ui-select', { value: select.value });
    });
  }

  render() {
    const label = this.getAttribute('label') || '';
    const placeholder = this.getAttribute('placeholder') || 'Select an option';
    const disabled = this.hasAttribute('disabled');
    const error = this.getAttribute('error') || '';

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: block; font-family: 'Inter', system-ui, sans-serif; }

        .field { display: grid; gap: 0.5rem; }
        label { font-size: 0.85rem; font-weight: 600; color: #111827; }
        select {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 0.75rem;
          padding: 0.9rem 1rem;
          background: #fff;
          color: #111827;
          appearance: none;
          font-size: 0.95rem;
          outline: none;
          transition: border-color 150ms ease, box-shadow 150ms ease;
        }
        select:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
        }
        select:disabled { background: #f8fafc; cursor: not-allowed; }

        .hint { font-size: 0.85rem; color: #6b7280; }
        .error { color: #dc2626; font-size: 0.8rem; min-height: 1rem; }
      </style>

      <div class="field">
        ${label ? html`<label>${label}</label>` : ''}
        <select ${disabled ? 'disabled' : ''}>
          <option disabled selected hidden>${placeholder}</option>
          <slot></slot>
        </select>
        <div class="error">${error}</div>
      </div>
    `;
  }
}

registerComponent('af-ui-select', AfriUISelect);
export default AfriUISelect;
