/**
 * AfriCode Badge/Tag Component
 * 
 * Status indicators, labels, and tags.
 * Suitable for: E-commerce (product tags), Healthcare (status), Finance (categories)
 * 
 * @module components/badge
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriBadge extends AfriCodeComponent {
    static get observedAttributes() {
        return ['variant', 'size', 'removable'];
    }

    constructor() {
        super();
        this.render();
    }

    connectedCallback() {
        this.shadowRoot.querySelector('.remove-btn')?.addEventListener('click', () => {
            this.emit('af-remove');
            this.remove();
        });
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const variant = this.getAttribute('variant') || 'default';
        const size = this.getAttribute('size') || 'md';
        const removable = this.hasAttribute('removable');

        const variants = {
            default: { bg: '#e9ecef', text: '#495057' },
            success: { bg: '#d4edda', text: '#155724' },
            warning: { bg: '#fff3cd', text: '#856404' },
            error: { bg: '#f8d7da', text: '#721c24' },
            info: { bg: '#d1ecf1', text: '#0c5460' },
            tanzania: { bg: '#1EB53A', text: '#FFFFFF' },
            maasai: { bg: '#FF0000', text: '#FFFFFF' },
            ndebele: { bg: '#4169E1', text: '#FFFFFF' },
            gold: { bg: '#FCD116', text: '#000000' }
        };
        const v = variants[variant] || variants.default;

        const sizes = {
            sm: { padding: '2px 6px', fontSize: '11px' },
            md: { padding: '4px 10px', fontSize: '13px' },
            lg: { padding: '6px 14px', fontSize: '15px' }
        };
        const s = sizes[size] || sizes.md;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: ${s.padding};
          font-size: ${s.fontSize};
          font-weight: 600;
          background: ${v.bg};
          color: ${v.text};
          border-radius: 100px;
          white-space: nowrap;
        }

        .remove-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          font-size: 14px;
          line-height: 1;
          color: inherit;
          opacity: 0.7;
          margin-left: 2px;
        }

        .remove-btn:hover {
          opacity: 1;
        }
      </style>

      <span class="badge">
        <slot></slot>
        ${removable ? '<button class="remove-btn" aria-label="Remove">×</button>' : ''}
      </span>
    `;
    }
}

registerComponent('af-badge', AfriBadge);
export default AfriBadge;
