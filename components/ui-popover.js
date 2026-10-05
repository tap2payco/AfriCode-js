/**
 * AfriCode UI Popover
 *
 * A small popover panel for contextual actions and menus.
 * @module components/ui-popover
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUIPopover extends AfriCodeComponent {
  static get observedAttributes() {
    return ['label', 'open'];
  }

  constructor() {
    super();
    this._open = this.hasAttribute('open');
    this.render();
  }

  connectedCallback() {
    this._attachListeners();
  }

  attributeChangedCallback() {
    this._open = this.hasAttribute('open');
    this.render();
    this._attachListeners();
  }

  _attachListeners() {
    const trigger = this.shadowRoot.querySelector('.trigger');
    if (!trigger) {return;}
    trigger.addEventListener('click', () => {
      this._open = !this._open;
      if (this._open) {this.setAttribute('open', '');}
      else {this.removeAttribute('open');}
      this.render();
      this._attachListeners();
    });
  }

  render() {
    const label = this.getAttribute('label') || 'Open';
    const open = this._open;

    this.shadowRoot.innerHTML = html`
      <style>
        :host { position: relative; display: inline-flex; }
        .trigger {
          border: 1px solid #cbd5e1;
          border-radius: 0.75rem;
          padding: 0.75rem 1rem;
          background: #fff;
          color: #111827;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          font-weight: 600;
        }
        .panel {
          position: absolute;
          top: calc(100% + 0.5rem);
          right: 0;
          min-width: 220px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          box-shadow: 0 20px 40px rgba(15, 23, 42, 0.08);
          border-radius: 1rem;
          padding: 1rem;
          opacity: ${open ? '1' : '0'};
          visibility: ${open ? 'visible' : 'hidden'};
          transform: ${open ? 'translateY(0)' : 'translateY(-10px)'};
          transition: opacity 180ms ease, transform 180ms ease;
          z-index: 10;
        }
      </style>
      <button class="trigger" type="button">${label}</button>
      <div class="panel"><slot></slot></div>
    `;
  }
}

registerComponent('af-ui-popover', AfriUIPopover);
export default AfriUIPopover;
