/**
 * AfriCode Tabs Component
 * 
 * Tabbed navigation for organized content sections.
 * Suitable for: Dashboards, Settings, Product details, Documentation
 * 
 * @module components/tabs
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriTabs extends AfriCodeComponent {
    static get observedAttributes() {
        return ['theme'];
    }

    constructor() {
        super();
        this._activeTab = 0;
        this.render();
    }

    connectedCallback() {
        this._setupTabs();
        this.addEventListener('keydown', this._handleKeydown.bind(this));
    }

    _handleKeydown(e) {
        const tabSlot = this.querySelector('[slot="tabs"]');
        const tabItems = tabSlot ? Array.from(tabSlot.children) : [];
        
        if (tabItems.length === 0) {return;}

        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                this._activeTab = this._activeTab > 0 ? this._activeTab - 1 : tabItems.length - 1;
                this.render();
                this._setupTabs();
                this._focusActiveTab();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this._activeTab = this._activeTab < tabItems.length - 1 ? this._activeTab + 1 : 0;
                this.render();
                this._setupTabs();
                this._focusActiveTab();
                break;
            case 'Home':
                e.preventDefault();
                this._activeTab = 0;
                this.render();
                this._setupTabs();
                this._focusActiveTab();
                break;
            case 'End':
                e.preventDefault();
                this._activeTab = tabItems.length - 1;
                this.render();
                this._setupTabs();
                this._focusActiveTab();
                break;
        }
    }

    _focusActiveTab() {
        const tabs = this.shadowRoot.querySelectorAll('.tab-button');
        if (tabs[this._activeTab]) {
            tabs[this._activeTab].focus();
        }
    }

    _setupTabs() {
        const tabs = this.shadowRoot.querySelectorAll('.tab-button');
        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => {
                this._activeTab = index;
                this.render();
                this._setupTabs();
                this.emit('af-tab-change', { index, tab: tab.textContent });
            });
        });
    }

    attributeChangedCallback() {
        this.render();
        this._setupTabs();
    }

    render() {
        const theme = this.getAttribute('theme') || 'tanzania';
        const tabSlot = this.querySelector('[slot="tabs"]');
        const tabItems = tabSlot ? Array.from(tabSlot.children) : [];

        const themes = {
            tanzania: { active: '#1EB53A', text: '#FFFFFF' },
            maasai: { active: '#FF0000', text: '#FFFFFF' },
            ndebele: { active: '#4169E1', text: '#FFFFFF' }
        };
        const t = themes[theme] || themes.tanzania;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .tabs-container {
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .tab-list {
          display: flex;
          background: #f5f5f5;
          border-bottom: 2px solid #eee;
          overflow-x: auto;
        }

        .tab-button {
          padding: 13px 21px;
          background: none;
          border: none;
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
          color: #666;
          cursor: pointer;
          white-space: nowrap;
          transition: all 200ms ease;
          border-bottom: 2px solid transparent;
          margin-bottom: -2px;
        }

        .tab-button:hover {
          color: ${t.active};
          background: rgba(0,0,0,0.03);
        }

        .tab-button.active {
          color: ${t.active};
          border-bottom-color: ${t.active};
          background: white;
        }

        .tab-panels {
          background: white;
          padding: 21px;
        }

        .tab-panel {
          display: none;
        }

        .tab-panel.active {
          display: block;
          animation: fadeIn 200ms ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        ::slotted([slot="tabs"]) {
          display: none;
        }
      </style>

      <div class="tabs-container">
        <div class="tab-list" role="tablist">
          ${tabItems.map((tab, i) => `
            <button class="tab-button ${i === this._activeTab ? 'active' : ''}" 
                    role="tab" 
                    aria-selected="${i === this._activeTab}"
                    aria-controls="panel-${i}"
                    tabindex="${i === this._activeTab ? '0' : '-1'}"
                    id="tab-${i}">
              ${tab.getAttribute('label') || `Tab ${i + 1}`}
            </button>
          `).join('')}
        </div>
        <div class="tab-panels">
          ${tabItems.map((tab, i) => `
            <div class="tab-panel ${i === this._activeTab ? 'active' : ''}" 
                 role="tabpanel"
                 id="panel-${i}"
                 aria-labelledby="tab-${i}">
              ${tab.innerHTML}
            </div>
          `).join('')}
        </div>
      </div>
      <slot name="tabs"></slot>
    `;
    }
}

registerComponent('af-tabs', AfriTabs);
export default AfriTabs;
