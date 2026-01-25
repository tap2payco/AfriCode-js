/**
 * AfriCode Alert/Notification Component
 * 
 * Status messages, alerts, and notifications with cultural theming.
 * Suitable for: Healthcare alerts, Financial notifications, System messages
 * 
 * @module components/alert
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriAlert extends AfriCodeComponent {
    static get observedAttributes() {
        return ['type', 'title', 'dismissible'];
    }

    constructor() {
        super();
        this.render();
    }

    connectedCallback() {
        this.shadowRoot.querySelector('.close-btn')?.addEventListener('click', () => {
            this.remove();
            this.emit('af-dismiss');
        });
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const type = this.getAttribute('type') || 'info';
        const title = this.getAttribute('title') || '';
        const dismissible = this.hasAttribute('dismissible');

        const types = {
            success: { bg: '#d4edda', border: '#1EB53A', text: '#155724', icon: '✓' },
            warning: { bg: '#fff3cd', border: '#FCD116', text: '#856404', icon: '⚠' },
            error: { bg: '#f8d7da', border: '#DC3545', text: '#721c24', icon: '✕' },
            info: { bg: '#d1ecf1', border: '#00A3DD', text: '#0c5460', icon: 'ℹ' }
        };
        const t = types[type] || types.info;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .alert {
          padding: 13px 21px;
          border-radius: 5px;
          border-left: 4px solid ${t.border};
          background: ${t.bg};
          color: ${t.text};
          display: flex;
          align-items: flex-start;
          gap: 13px;
          animation: slideIn 300ms ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .icon {
          font-size: 18px;
          flex-shrink: 0;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: ${t.border};
          color: white;
          border-radius: 50%;
        }

        .content {
          flex: 1;
        }

        .title {
          font-weight: 600;
          margin-bottom: 3px;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          color: ${t.text};
          opacity: 0.7;
          padding: 0;
          line-height: 1;
        }

        .close-btn:hover {
          opacity: 1;
        }

        ::slotted(*) {
          margin: 0;
        }
      </style>

      <div class="alert" role="alert">
        <span class="icon">${t.icon}</span>
        <div class="content">
          ${title ? `<div class="title">${title}</div>` : ''}
          <slot></slot>
        </div>
        ${dismissible ? '<button class="close-btn" aria-label="Dismiss">×</button>' : ''}
      </div>
    `;
    }
}

registerComponent('af-alert', AfriAlert);
export default AfriAlert;
