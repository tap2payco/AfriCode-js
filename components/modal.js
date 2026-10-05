/**
 * AfriCode Modal/Dialog Component
 * 
 * Accessible modal dialog with backdrop and animations.
 * Suitable for: Confirmations, Forms, Details view, Alerts
 * 
 * @module components/modal
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriModal extends AfriCodeComponent {
    static get observedAttributes() {
        return ['open', 'theme', 'size', 'aria-label', 'aria-labelledby'];
    }

    constructor() {
        super();
        this.render();
    }

    connectedCallback() {
        this._setupListeners();
    }

    _setupListeners() {
        // Close on backdrop click
        this.shadowRoot.querySelector('.backdrop')?.addEventListener('click', (e) => {
            if (e.target.classList.contains('backdrop')) {
                this.close();
            }
        });

        // Close button
        this.shadowRoot.querySelector('.close-btn')?.addEventListener('click', () => {
            this.close();
        });

        // ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.hasAttribute('open')) {
                this.close();
            }
        });

        // Focus trapping
        this.shadowRoot.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' && this.hasAttribute('open')) {
                this._handleTabKey(e);
            }
        });
    }

    _getFocusableElements() {
        const modal = this.shadowRoot.querySelector('.modal');
        const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
        
        // Modal internals
        const shadowFocusables = Array.from(modal?.querySelectorAll(focusableSelectors) || []);
        
        // Slotted contents
        const lightFocusables = Array.from(this.querySelectorAll(focusableSelectors));
        
        return [...shadowFocusables, ...lightFocusables];
    }

    _focusFirstFocusableElement() {
        const focusableElements = this._getFocusableElements();
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        } else {
            this.shadowRoot.querySelector('.close-btn')?.focus();
        }
    }

    _handleTabKey(e) {
        const focusableElements = this._getFocusableElements();
        if (focusableElements.length === 0) {
            e.preventDefault();
            return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            // Shift + Tab
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            // Tab
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    open() {
        this.setAttribute('open', '');
        document.body.style.overflow = 'hidden';
        
        // Focus management
        this._previousFocus = document.activeElement;
        this._focusFirstFocusableElement();
        
        this.emit('af-open');
    }

    close() {
        this.removeAttribute('open');
        document.body.style.overflow = '';
        
        // Restore focus
        if (this._previousFocus && this._previousFocus.focus) {
            this._previousFocus.focus();
        }
        
        this.emit('af-close');
    }

    attributeChangedCallback(name, _oldVal, _newVal) {
        this.render();
        if (name === 'open') {
            this._setupListeners();
        }
    }

    render() {
        const isOpen = this.hasAttribute('open');
        const theme = this.getAttribute('theme') || 'tanzania';
        const size = this.getAttribute('size') || 'md';

        const themes = {
            tanzania: { accent: '#1EB53A' },
            maasai: { accent: '#FF0000' },
            ndebele: { accent: '#4169E1' }
        };
        const t = themes[theme] || themes.tanzania;

        const sizes = {
            sm: '400px',
            md: '560px',
            lg: '720px',
            full: '95vw'
        };

        const ariaLabel = this.getAttribute('aria-label');
        const ariaLabelledBy = this.getAttribute('aria-labelledby') || 'modal-title';

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          font-family: 'Inter', system-ui, sans-serif;
        }

        .backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: ${isOpen ? 'flex' : 'none'};
          align-items: center;
          justify-content: center;
          z-index: 10000;
          animation: fadeIn 200ms ease-out;
          padding: 21px;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .modal {
          background: white;
          border-radius: 8px;
          width: 100%;
          max-width: ${sizes[size] || sizes.md};
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          animation: slideUp 300ms ease-out;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .modal-header {
          padding: 13px 21px;
          border-bottom: 1px solid #eee;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .modal-header ::slotted(*) {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #666;
          padding: 0;
          line-height: 1;
        }

        .close-btn:hover {
          color: ${t.accent};
        }

        .modal-body {
          padding: 21px;
          overflow-y: auto;
          flex: 1;
        }

        .modal-footer {
          padding: 13px 21px;
          border-top: 1px solid #eee;
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }
      </style>

      <div class="backdrop">
        <div class="modal" role="dialog" aria-modal="true" ${ariaLabel ? `aria-label="${ariaLabel}"` : `aria-labelledby="${ariaLabelledBy}"`}>
          <div class="modal-header">
            <slot name="header" id="modal-title"></slot>
            <button class="close-btn" aria-label="Close modal">×</button>
          </div>
          <div class="modal-body">
            <slot></slot>
          </div>
          <div class="modal-footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    `;
    }
}

registerComponent('af-modal', AfriModal);
export default AfriModal;
