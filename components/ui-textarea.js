/**
 * AfriCode UI Textarea
 *
 * Styled textarea component for forms and content entry.
 * @module components/ui-textarea
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUITextarea extends AfriCodeComponent {
  static get observedAttributes() {
    return ['label', 'placeholder', 'rows', 'disabled', 'error'];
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
    const textarea = this.shadowRoot.querySelector('textarea');
    if (!textarea) {return;}
    textarea.addEventListener('input', () => {
      this.emit('af-ui-textarea', { value: textarea.value });
    });
  }

  render() {
    const label = this.getAttribute('label') || '';
    const placeholder = this.getAttribute('placeholder') || '';
    const rows = this.getAttribute('rows') || '4';
    const disabled = this.hasAttribute('disabled');
    const error = this.getAttribute('error') || '';

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: block; font-family: 'Inter', system-ui, sans-serif; }

        .field { display: grid; gap: 0.5rem; }
        label { font-size: 0.85rem; font-weight: 600; color: #111827; }
        textarea {
          width: 100%;
          min-height: 120px;
          border: 1px solid #d1d5db;
          border-radius: 0.75rem;
          padding: 1rem;
          font-size: 0.95rem;
          font-family: inherit;
          color: #111827;
          resize: vertical;
          background: #fff;
          transition: border-color 150ms ease, box-shadow 150ms ease;
        }
        textarea:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
          outline: none;
        }
        textarea:disabled { background: #f8fafc; cursor: not-allowed; }

        .error { color: #dc2626; font-size: 0.8rem; min-height: 1rem; }
      </style>

      <div class="field">
        ${label ? html`<label>${label}</label>` : ''}
        <textarea rows="${rows}" placeholder="${placeholder}" ${disabled ? 'disabled' : ''}></textarea>
        <div class="error">${error}</div>
      </div>
    `;
  }
}

registerComponent('af-ui-textarea', AfriUITextarea);
export default AfriUITextarea;
