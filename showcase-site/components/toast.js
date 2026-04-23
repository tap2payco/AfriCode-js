/**
 * AfriCode Toast Component
 * 
 * Notification toasts with customizable types and auto-dismiss.
 * 
 * @module components/toast
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriToast extends AfriCodeComponent {
    static get observedAttributes() {
        return ['type', 'message', 'duration'];
    }

    constructor() {
        super();
        this.render();
    }

    show(message, type = 'info', duration = 4000) {
        this.setAttribute('message', message);
        this.setAttribute('type', type);
        this.render();

        const toast = this.shadowRoot.querySelector('.toast');
        toast.classList.add('show');

        if (duration > 0) {
            setTimeout(() => this.hide(), duration);
        }
    }

    hide() {
        const toast = this.shadowRoot.querySelector('.toast');
        toast.classList.remove('show');
        setTimeout(() => this.emit('af-toast-close'), 300);
    }

    render() {
        const type = this.getAttribute('type') || 'info';
        const message = this.getAttribute('message') || '';

        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };

        const colors = {
            success: '#1EB53A',
            error: '#EF3340',
            warning: '#FCD116',
            info: '#00A3DD'
        };

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 9999;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .toast {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          background: #121212;
          border: 1px solid #1e1e1e;
          border-left: 4px solid ${colors[type]};
          border-radius: 8px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.5);
          transform: translateX(120%);
          opacity: 0;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .toast.show {
          transform: translateX(0);
          opacity: 1;
        }

        .toast-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: ${colors[type]}20;
          color: ${colors[type]};
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: bold;
        }

        .toast-content {
          flex: 1;
        }

        .toast-message {
          color: #ffffff;
          font-size: 0.95rem;
        }

        .toast-close {
          background: none;
          border: none;
          color: #606060;
          cursor: pointer;
          padding: 4px;
          font-size: 18px;
          line-height: 1;
        }

        .toast-close:hover {
          color: #ffffff;
        }
      </style>

      <div class="toast">
        <span class="toast-icon">${icons[type]}</span>
        <div class="toast-content">
          <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" id="close">×</button>
      </div>
    `;

        this.shadowRoot.getElementById('close')?.addEventListener('click', () => this.hide());
    }
}

registerComponent('af-toast', AfriToast);
export default AfriToast;
