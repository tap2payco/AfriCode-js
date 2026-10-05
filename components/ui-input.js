/**
 * AfriCode UI Input
 *
 * A styled input component with label support for forms and data entry.
 *
 * @module components/ui-input
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUIInput extends AfriCodeComponent {
  static get observedAttributes() {
    return ['label', 'placeholder', 'type', 'value', 'disabled', 'error'];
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
    const input = this.shadowRoot.querySelector('input');
    if (!input) {return;}
    input.addEventListener('input', () => {
      this.emit('af-ui-input', { value: input.value });
    });
  }

  render() {
    const label = this.getAttribute('label') || '';
    const placeholder = this.getAttribute('placeholder') || '';
    const type = this.getAttribute('type') || 'text';
    const value = this.getAttribute('value') || '';
    const disabled = this.hasAttribute('disabled');
    const error = this.getAttribute('error') || '';

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: block; font-family: 'Inter', system-ui, sans-serif; }

        label {
          display: block;
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #111827;
        }

        .field {
          display: grid;
          gap: 0.45rem;
        }

        input {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 0.75rem;
          padding: 0.95rem 1rem;
          font-size: 0.95rem;
          color: #111827;
          background: #ffffff;
          transition: border-color 150ms ease, box-shadow 150ms ease;
        }

        input:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
        }

        input:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          background: #f8fafc;
        }

        .error {
          color: #dc2626;
          font-size: 0.8rem;
          min-height: 1rem;
        }
      </style>

      <div class="field">
        ${label ? html`<label>${label}</label>` : ''}
        <input
          type="${type}"
          placeholder="${placeholder}"
          value="${value}"
          ${disabled ? 'disabled' : ''}
          aria-invalid="${Boolean(error)}"
        />
        <div class="error">${error}</div>
      </div>
    `;
  }
}

registerComponent('af-ui-input', AfriUIInput);
export default AfriUIInput;
