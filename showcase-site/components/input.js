/**
 * AfriCode Input Component
 * 
 * Form input with validation, icons, and cultural styling.
 * Suitable for: All sectors requiring data collection
 * 
 * @module components/input
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriInput extends AfriCodeComponent {
    static get observedAttributes() {
        return ['type', 'label', 'placeholder', 'error', 'helper', 'theme', 'icon', 'required'];
    }

    constructor() {
        super();
        this.render();
    }

    get value() {
        return this.shadowRoot.querySelector('input')?.value || '';
    }

    set value(val) {
        const input = this.shadowRoot.querySelector('input');
        if (input) {input.value = val;}
    }

    connectedCallback() {
        const input = this.shadowRoot.querySelector('input');
        input?.addEventListener('input', (e) => {
            this.emit('af-input', { value: e.target.value });
        });
        input?.addEventListener('blur', () => {
            this.emit('af-blur', { value: this.value });
        });
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const type = this.getAttribute('type') || 'text';
        const label = this.getAttribute('label') || '';
        const placeholder = this.getAttribute('placeholder') || '';
        const error = this.getAttribute('error') || '';
        const helper = this.getAttribute('helper') || '';
        const theme = this.getAttribute('theme') || 'tanzania';
        const icon = this.getAttribute('icon') || '';
        const required = this.hasAttribute('required');

        const themes = {
            tanzania: { focus: '#1EB53A', error: '#DC3545' },
            maasai: { focus: '#FF0000', error: '#8B0000' },
            ndebele: { focus: '#4169E1', error: '#DC143C' }
        };
        const t = themes[theme] || themes.tanzania;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .input-wrapper {
          position: relative;
        }

        label {
          display: block;
          font-weight: 500;
          margin-bottom: 5px;
          color: #333;
          font-size: 14px;
        }

        .required-star {
          color: ${t.error};
          margin-left: 2px;
        }

        .input-container {
          position: relative;
          display: flex;
          align-items: center;
        }

        input {
          width: 100%;
          padding: 10px 13px;
          ${icon ? 'padding-left: 40px;' : ''}
          font-size: 15px;
          border: 2px solid #ddd;
          border-radius: 5px;
          transition: all 200ms ease;
          font-family: inherit;
          box-sizing: border-box;
        }

        input:focus {
          outline: none;
          border-color: ${error ? t.error : t.focus};
          box-shadow: 0 0 0 3px ${error ? t.error + '20' : t.focus + '20'};
        }

        input.has-error {
          border-color: ${t.error};
        }

        .icon {
          position: absolute;
          left: 13px;
          color: #888;
          font-size: 16px;
          pointer-events: none;
        }

        .helper-text {
          font-size: 12px;
          margin-top: 4px;
          color: #666;
        }

        .error-text {
          font-size: 12px;
          margin-top: 4px;
          color: ${t.error};
        }
      </style>

      <div class="input-wrapper">
        ${label ? `<label>${label}${required ? '<span class="required-star">*</span>' : ''}</label>` : ''}
        <div class="input-container">
          ${icon ? `<span class="icon">${icon}</span>` : ''}
          <input 
            type="${type}"
            placeholder="${placeholder}"
            class="${error ? 'has-error' : ''}"
            ${required ? 'required' : ''}
          />
        </div>
        ${error ? `<div class="error-text">${error}</div>` : ''}
        ${helper && !error ? `<div class="helper-text">${helper}</div>` : ''}
      </div>
    `;
    }
}

registerComponent('af-input', AfriInput);
export default AfriInput;
