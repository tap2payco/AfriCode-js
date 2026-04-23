/**
 * AfriCode Dropdown Component
 * 
 * Dropdown menu with keyboard navigation.
 * 
 * @module components/dropdown
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriDropdown extends AfriCodeComponent {
    static get observedAttributes() {
        return ['label', 'open'];
    }

    constructor() {
        super();
        this._open = false;
        this.render();
    }

    toggle() {
        this._open = !this._open;
        if (this._open) {
            this.setAttribute('open', '');
        } else {
            this.removeAttribute('open');
        }
        this.render();
    }

    close() {
        this._open = false;
        this.removeAttribute('open');
        this.render();
    }

    connectedCallback() {
        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!this.contains(e.target)) {
                this.close();
            }
        });

        // Keyboard navigation
        this.addEventListener('keydown', this._handleKeydown.bind(this));
    }

    _handleKeydown(e) {
        const trigger = this.shadowRoot.getElementById('trigger');
        
        switch (e.key) {
            case 'Enter':
            case ' ':
                e.preventDefault();
                this.toggle();
                break;
            case 'Escape':
                if (this._open) {
                    e.preventDefault();
                    this.close();
                    trigger.focus();
                }
                break;
            case 'ArrowDown':
                if (!this._open) {
                    e.preventDefault();
                    this.toggle();
                }
                break;
        }
    }

    render() {
        const label = this.getAttribute('label') || 'Menu';
        const open = this.hasAttribute('open');

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
          position: relative;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .dropdown-trigger {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: #1e1e1e;
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          color: #ffffff;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .dropdown-trigger:hover {
          border-color: #1EB53A;
        }

        .dropdown-arrow {
          transition: transform 0.2s;
          ${open ? 'transform: rotate(180deg);' : ''}
        }

        .dropdown-menu {
          position: absolute;
          top: 100%;
          left: 0;
          min-width: 180px;
          margin-top: 4px;
          background: #121212;
          border: 1px solid #1e1e1e;
          border-radius: 8px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.5);
          opacity: ${open ? 1 : 0};
          visibility: ${open ? 'visible' : 'hidden'};
          transform: translateY(${open ? 0 : '-10px'});
          transition: all 0.2s ease;
          z-index: 1000;
          overflow: hidden;
        }

        ::slotted(a), ::slotted(button), ::slotted(div) {
          display: block;
          padding: 12px 16px;
          color: #a0a0a0;
          text-decoration: none;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.15s;
        }

        ::slotted(a:hover), ::slotted(button:hover), ::slotted(div:hover) {
          background: #1e1e1e;
          color: #1EB53A;
        }

        ::slotted(hr) {
          border: none;
          border-top: 1px solid #1e1e1e;
          margin: 4px 0;
        }
      </style>

      <button class="dropdown-trigger" id="trigger" aria-expanded="${open}" aria-haspopup="menu">
        ${label}
        <span class="dropdown-arrow" aria-hidden="true">▼</span>
      </button>
      <div class="dropdown-menu" role="menu" ${open ? '' : 'aria-hidden="true"'}>
        <slot></slot>
      </div>
    `;

        this.shadowRoot.getElementById('trigger').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle();
        });
    }
}

registerComponent('af-dropdown', AfriDropdown);
export default AfriDropdown;
