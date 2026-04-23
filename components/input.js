/**
 * AfriCode Input Component
 * 
 * Form input with validation, icons, and cultural styling.
 * Suitable for: All sectors requiring data collection
 * 
 * @module components/input
 */

import { AfriCodeComponent, registerComponent } from './base.js';
import { Validation, rules } from '../core/validation.js';

export class AfriInput extends AfriCodeComponent {
    static get observedAttributes() {
        return ['type', 'name', 'label', 'placeholder', 'error', 'helper', 'theme', 'icon', 'required', 'aria-label', 'aria-describedby', 'validation'];
    }

    constructor() {
        super();
        this._uniqueId = Math.random().toString(36).substr(2, 9);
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
        this._attachInputListeners();
        this.loadStyles();
    }

    attributeChangedCallback() {
        this.render();
        this._attachInputListeners();
    }

    _attachInputListeners() {
        const input = this.shadowRoot.querySelector('input');
        if (!input) {return;}

        input.addEventListener('input', (e) => {
            this.emit('af-input', { value: e.target.value });
            if (this.hasAttribute('error')) {
                this.removeAttribute('error');
            }
        });

        input.addEventListener('blur', () => {
            this.emit('af-blur', { value: this.value });
            this._validateInput();
        });
    }

    _setupValidation() {
        const validationRule = this.getAttribute('validation');
        if (!validationRule) {return;}

        const input = this.shadowRoot.querySelector('input');
        if (!input) {return;}

        input.addEventListener('input', () => {
            if (this.hasAttribute('error')) {
                this.removeAttribute('error');
            }
        });
    }

    _validateInput() {
        const input = this.shadowRoot.querySelector('input');
        if (!input) {return;}

        const validationRule = this.getAttribute('validation');
        const value = input.value;
        const required = this.hasAttribute('required');

        // Check required first
        if (required && !value.trim()) {
            this.setAttribute('error', 'This field is required');
            return;
        }

        // Apply validation rule
        if (validationRule && value.trim()) {
            const schema = this._getValidationSchema(validationRule);
            if (schema) {
                const result = Validation.validateField(schema, value);
                if (!result.success) {
                    this.setAttribute('error', result.error);
                } else {
                    this.removeAttribute('error');
                }
            }
        }
    }

    _getValidationSchema(ruleName) {
        const ruleMap = {
            'email': rules.email(),
            'password': rules.password(),
            'phone': rules.phone(),
            'url': rules.url(),
            'required': rules.required()
        };

        // Handle parameterized rules like minLength:5
        if (ruleName.includes(':')) {
            const [rule, param] = ruleName.split(':');
            const numParam = parseInt(param);

            switch (rule) {
                case 'minLength':
                    return rules.minLength(numParam);
                case 'maxLength':
                    return rules.maxLength(numParam);
                case 'pattern':
                    return rules.pattern(new RegExp(param), 'Invalid format');
            }
        }

        return ruleMap[ruleName] || null;
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const type = this.getAttribute('type') || 'text';
        const name = this.getAttribute('name') || '';
        const label = this.getAttribute('label') || '';
        const placeholder = this.getAttribute('placeholder') || '';
        const error = this.getAttribute('error') || '';
        const helper = this.getAttribute('helper') || '';
        const theme = this.getAttribute('theme') || 'tanzania';
        const icon = this.getAttribute('icon') || '';
        const required = this.hasAttribute('required');
        const ariaLabel = this.getAttribute('aria-label');
        const ariaDescribedBy = this.getAttribute('aria-describedby');

        const themes = {
            tanzania: { focus: '#1EB53A', error: '#DC3545' },
            maasai: { focus: '#FF0000', error: '#8B0000' },
            ndebele: { focus: '#4169E1', error: '#DC143C' }
        };
        const t = themes[theme] || themes.tanzania;

        const describedByList = [];
        if (error) {describedByList.push(`error-${this._uniqueId}`);}
        else if (helper) {describedByList.push(`helper-${this._uniqueId}`);}
        if (ariaDescribedBy) {describedByList.push(...ariaDescribedBy.split(' '));}
        const combinedDescribedBy = describedByList.length > 0 ? `aria-describedby="${describedByList.join(' ')}"` : '';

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
        ${label ? `<label for="input-${this._uniqueId}">${label}${required ? '<span class="required-star">*</span>' : ''}</label>` : ''}
        <div class="input-container">
          ${icon ? `<span class="icon">${icon}</span>` : ''}
          <input 
            id="input-${this._uniqueId}"
            name="${name}"
            type="${type}"
            placeholder="${placeholder}"
            class="${error ? 'has-error' : ''}"
            ${required ? 'required' : ''}
            ${ariaLabel ? `aria-label="${ariaLabel}"` : ''}
            ${error ? 'aria-invalid="true"' : ''}
            ${combinedDescribedBy}
          />
        </div>
        ${error ? `<div id="error-${this._uniqueId}" class="error-text" role="alert">${error}</div>` : ''}
        ${helper && !error ? `<div id="helper-${this._uniqueId}" class="helper-text">${helper}</div>` : ''}
      </div>
    `;
    }
}

registerComponent('af-input', AfriInput);
export default AfriInput;
