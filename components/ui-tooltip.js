/**
 * AfriCode UI Tooltip
 *
 * Lightweight tooltip component for inline help and hover hints.
 * @module components/ui-tooltip
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUITooltip extends AfriCodeComponent {
  static get observedAttributes() {
    return ['text', 'position'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const text = this.getAttribute('text') || '';
    const position = this.getAttribute('position') || 'top';

    this.shadowRoot.innerHTML = html`
      <style>
        :host { position: relative; display: inline-flex; }

        .tooltip {
          position: absolute;
          white-space: nowrap;
          padding: 0.55rem 0.75rem;
          background: rgba(15, 23, 42, 0.95);
          color: #fff;
          border-radius: 0.65rem;
          font-size: 0.75rem;
          transform: translateY(-8px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s ease, transform 0.2s ease;
          z-index: 100;
        }
        :host(:hover) .tooltip { opacity: 1; transform: translateY(0); }
        .tooltip::after {
          content: '';
          position: absolute;
          width: 0;
          height: 0;
          border-style: solid;
        }
        .tooltip.top { bottom: 100%; left: 50%; transform: translate(-50%, -8px); }
        .tooltip.top::after { top: 100%; left: 50%; transform: translateX(-50%); border-width: 6px 6px 0 6px; border-color: rgba(15,23,42,0.95) transparent transparent transparent; }
        .tooltip.bottom { top: 100%; left: 50%; transform: translate(-50%, 8px); }
        .tooltip.bottom::after { bottom: 100%; left: 50%; transform: translateX(-50%); border-width: 0 6px 6px 6px; border-color: transparent transparent rgba(15,23,42,0.95) transparent; }
      </style>
      <slot></slot>
      <div class="tooltip ${position}" role="tooltip">${text}</div>
    `;
  }
}

registerComponent('af-ui-tooltip', AfriUITooltip);
export default AfriUITooltip;
