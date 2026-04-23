/**
 * AfriCode Tooltip Component
 * 
 * Hover tooltips with positioning options.
 * 
 * @module components/tooltip
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriTooltip extends AfriCodeComponent {
    static get observedAttributes() {
        return ['text', 'position'];
    }

    constructor() {
        super();
        this._tooltipId = `af-tooltip-${Math.random().toString(36).substr(2, 9)}`;
        this.render();
    }

    connectedCallback() {
        this._setupTooltipListeners();
    }

    attributeChangedCallback() {
        this.render();
        this._setupTooltipListeners();
    }

    _setupTooltipListeners() {
        const trigger = this.shadowRoot.querySelector('.tooltip-trigger');
        const content = this.shadowRoot.querySelector('.tooltip-content');

        if (!trigger || !content) {return;}

        trigger.addEventListener('focus', () => {
            content.style.opacity = '1';
            content.style.visibility = 'visible';
            content.setAttribute('aria-hidden', 'false');
        });

        trigger.addEventListener('blur', () => {
            content.style.opacity = '0';
            content.style.visibility = 'hidden';
            content.setAttribute('aria-hidden', 'true');
        });

        trigger.addEventListener('mouseenter', () => {
            content.style.opacity = '1';
            content.style.visibility = 'visible';
            content.setAttribute('aria-hidden', 'false');
        });

        trigger.addEventListener('mouseleave', () => {
            content.style.opacity = '0';
            content.style.visibility = 'hidden';
            content.setAttribute('aria-hidden', 'true');
        });
    }

    render() {
        const text = this.getAttribute('text') || 'Tooltip';
        const position = this.getAttribute('position') || 'top';

        const positions = {
            top: `
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%) translateY(-8px);
      `,
            bottom: `
        top: 100%;
        left: 50%;
        transform: translateX(-50%) translateY(8px);
      `,
            left: `
        right: 100%;
        top: 50%;
        transform: translateY(-50%) translateX(-8px);
      `,
            right: `
        left: 100%;
        top: 50%;
        transform: translateY(-50%) translateX(8px);
      `
        };

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
          position: relative;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .tooltip-trigger {
          display: inline-block;
          cursor: help;
        }

        .tooltip-content {
          position: absolute;
          ${positions[position]}
          padding: 8px 12px;
          background: #1e1e1e;
          border: 1px solid #2a2a2a;
          border-radius: 6px;
          color: #ffffff;
          font-size: 0.85rem;
          white-space: nowrap;
          opacity: 0;
          visibility: hidden;
          transition: all 0.2s ease;
          z-index: 1000;
          box-shadow: 0 4px 20px rgba(0,0,0,0.4);
        }

        .tooltip-trigger:hover + .tooltip-content,
        .tooltip-trigger:focus + .tooltip-content,
        .tooltip-content:hover {
          opacity: 1;
          visibility: visible;
        }

        /* Arrow */
        .tooltip-content::after {
          content: '';
          position: absolute;
          border: 6px solid transparent;
          ${position === 'top' ? `
            top: 100%;
            left: 50%;
            transform: translateX(-50%);
            border-top-color: #1e1e1e;
          ` : ''}
          ${position === 'bottom' ? `
            bottom: 100%;
            left: 50%;
            transform: translateX(-50%);
            border-bottom-color: #1e1e1e;
          ` : ''}
          ${position === 'left' ? `
            left: 100%;
            top: 50%;
            transform: translateY(-50%);
            border-left-color: #1e1e1e;
          ` : ''}
          ${position === 'right' ? `
            right: 100%;
            top: 50%;
            transform: translateY(-50%);
            border-right-color: #1e1e1e;
          ` : ''}
        }
      </style>

      <span class="tooltip-trigger" tabindex="0" aria-describedby="${this._tooltipId}">
        <slot></slot>
      </span>
      <div class="tooltip-content" id="${this._tooltipId}" role="tooltip" aria-hidden="true">${text}</div>
    `;
    }
}

registerComponent('af-tooltip', AfriTooltip);
export default AfriTooltip;
