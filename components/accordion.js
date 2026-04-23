/**
 * AfriCode Accordion Component
 * 
 * Collapsible content sections for FAQs and organized information.
 * Suitable for: FAQs, Settings, Documentation, Course content
 * 
 * @module components/accordion
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriAccordion extends AfriCodeComponent {
    static get observedAttributes() {
        return ['theme', 'multiple'];
    }

    constructor() {
        super();
        this._openItems = new Set();
        this._uniqueId = Math.random().toString(36).substr(2, 9);
        this.render();
    }

    connectedCallback() {
        this._setupAccordion();
    }

    _setupAccordion() {
        const headers = this.shadowRoot.querySelectorAll('.accordion-header');
        headers.forEach((header, index) => {
            header.addEventListener('click', () => {
                this._toggleItem(index);
            });
        });
    }

    _toggleItem(index) {
        const multiple = this.hasAttribute('multiple');

        if (this._openItems.has(index)) {
            this._openItems.delete(index);
        } else {
            if (!multiple) {
                this._openItems.clear();
            }
            this._openItems.add(index);
        }

        this.render();
        this._setupAccordion();
        this.emit('af-toggle', { index, open: this._openItems.has(index) });
    }

    attributeChangedCallback() {
        this.render();
        this._setupAccordion();
    }

    render() {
        const theme = this.getAttribute('theme') || 'tanzania';
        const itemsSlot = this.querySelector('[slot="items"]');
        const items = itemsSlot ? Array.from(itemsSlot.children) : [];

        const themes = {
            tanzania: { accent: '#1EB53A' },
            maasai: { accent: '#FF0000' },
            ndebele: { accent: '#4169E1' }
        };
        const t = themes[theme] || themes.tanzania;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .accordion {
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .accordion-item {
          border-bottom: 1px solid #eee;
        }

        .accordion-item:last-child {
          border-bottom: none;
        }

        .accordion-header {
          width: 100%;
          padding: 16px 21px;
          background: white;
          border: none;
          text-align: left;
          font-family: inherit;
          font-size: 15px;
          font-weight: 600;
          color: #333;
          cursor: pointer;
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: all 200ms ease;
        }

        .accordion-header:hover {
          background: #f8f9fa;
        }

        .accordion-header.active {
          color: ${t.accent};
        }

        .accordion-icon {
          font-size: 12px;
          transition: transform 300ms ease;
        }

        .accordion-header.active .accordion-icon {
          transform: rotate(180deg);
        }

        .accordion-content {
          max-height: 0;
          overflow: hidden;
          background: #fafafa;
          transition: max-height 300ms ease-out;
        }

        .accordion-content.open {
          max-height: 500px;
        }

        .accordion-body {
          padding: 16px 21px;
          color: #555;
          line-height: 1.6;
        }

        ::slotted([slot="items"]) {
          display: none;
        }
      </style>

      <div class="accordion">
        ${items.map((item, i) => {
          const expanded = this._openItems.has(i);
          const headerId = `accordion-header-${this._uniqueId}-${i}`;
          const panelId = `accordion-panel-${this._uniqueId}-${i}`;
          return `
          <div class="accordion-item">
            <button
              class="accordion-header ${expanded ? 'active' : ''}"
              aria-expanded="${expanded}"
              aria-controls="${panelId}"
              id="${headerId}"
            >
              <span>${item.getAttribute('title') || `Item ${i + 1}`}</span>
              <span class="accordion-icon">▼</span>
            </button>
            <div
              class="accordion-content ${expanded ? 'open' : ''}"
              id="${panelId}"
              role="region"
              aria-labelledby="${headerId}"
            >
              <div class="accordion-body">
                ${item.innerHTML}
              </div>
            </div>
          </div>
        `}).join('')}
      </div>
      <slot name="items"></slot>
    `;
    }
}

registerComponent('af-accordion', AfriAccordion);
export default AfriAccordion;
