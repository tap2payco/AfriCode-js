/**
 * AfriCode UI Tabs
 *
 * A simple tabbed interface for content panels.
 * @module components/ui-tabs
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUITabs extends AfriCodeComponent {
  static get observedAttributes() {
    return ['active'];
  }

  constructor() {
    super();
    this._active = this.getAttribute('active') || '0';
    this.render();
  }

  connectedCallback() {
    this._attachListeners();
  }

  attributeChangedCallback() {
    this._active = this.getAttribute('active') || '0';
    this.render();
    this._attachListeners();
  }

  _attachListeners() {
    const tabButtons = this.shadowRoot.querySelectorAll('[role="tab"]');
    tabButtons.forEach((tab) => {
      tab.addEventListener('click', () => {
        const index = tab.getAttribute('data-index');
        this.setAttribute('active', index);
      });
    });
  }

  render() {
    const active = this._active;
    const tabs = Array.from(this.children).filter((child) => child.tagName.toLowerCase() === 'ui-tab-panel');

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: block; font-family: 'Inter', system-ui, sans-serif; }

        .tab-list {
          display: flex;
          gap: 0.5rem;
          border-bottom: 1px solid #e5e7eb;
          margin-bottom: 1rem;
        }
        button {
          all: unset;
          cursor: pointer;
          padding: 0.75rem 1rem;
          border-radius: 999px;
          color: #334155;
          font-weight: 600;
        }
        button.active {
          background: #2563eb;
          color: #fff;
        }
        .panel { display: none; }
        .panel.active { display: block; }
      </style>
      <div class="tab-list" role="tablist">
        ${tabs.map((tab, index) => html`
          <button
            role="tab"
            data-index="${index}"
            class="${String(index) === String(active) ? 'active' : ''}"
            aria-selected="${String(index) === String(active)}"
          >
            ${tab.getAttribute('label') || `Tab ${index + 1}`}
          </button>
        `).join('')}
      </div>
      ${tabs.map((tab, index) => html`
        <div class="panel ${String(index) === String(active) ? 'active' : ''}" role="tabpanel">
          ${tab.innerHTML}
        </div>
      `).join('')}
    `;
  }
}

export class AfriUITabPanel extends AfriCodeComponent {
  render() {
    this.shadowRoot.innerHTML = html`<slot></slot>`;
  }
}

registerComponent('af-ui-tabs', AfriUITabs);
registerComponent('ui-tab-panel', AfriUITabPanel);
export default AfriUITabs;
