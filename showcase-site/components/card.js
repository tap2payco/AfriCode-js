/**
 * AfriCode Simple Card Component
 * 
 * Versatile content card for various use cases.
 * Suitable for: Product cards, Blog posts, Team members, Stats
 * 
 * @module components/card
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriCard extends AfriCodeComponent {
    static get observedAttributes() {
        return ['theme', 'variant', 'clickable', 'image'];
    }

    constructor() {
        super();
        this.render();
    }

    connectedCallback() {
        if (this.hasAttribute('clickable')) {
            this.shadowRoot.querySelector('.card').addEventListener('click', () => {
                this.emit('af-click');
            });
        }
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const theme = this.getAttribute('theme') || 'default';
        const variant = this.getAttribute('variant') || 'elevated';
        const clickable = this.hasAttribute('clickable');
        const image = this.getAttribute('image');

        const themes = {
            default: { accent: '#333', border: '#eee' },
            tanzania: { accent: '#1EB53A', border: '#1EB53A' },
            maasai: { accent: '#FF0000', border: '#8B0000' },
            ndebele: { accent: '#4169E1', border: '#4169E1' }
        };
        const t = themes[theme] || themes.default;

        const variants = {
            elevated: 'box-shadow: 0 2px 12px rgba(0,0,0,0.1);',
            outlined: `border: 2px solid ${t.border};`,
            flat: 'background: #f8f9fa;'
        };

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .card {
          background: white;
          border-radius: 8px;
          overflow: hidden;
          ${variants[variant] || variants.elevated}
          transition: all 250ms ease;
          ${clickable ? 'cursor: pointer;' : ''}
        }

        ${clickable ? `
          .card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 24px rgba(0,0,0,0.15);
          }
        ` : ''}

        .card-image {
          width: 100%;
          height: 180px;
          object-fit: cover;
        }

        .card-body {
          padding: 21px;
        }

        ::slotted(h1), ::slotted(h2), ::slotted(h3), ::slotted(h4) {
          margin: 0 0 8px 0;
          color: ${t.accent};
        }

        ::slotted(p) {
          margin: 0 0 13px 0;
          color: #666;
          line-height: 1.6;
        }

        ::slotted(p:last-child) {
          margin-bottom: 0;
        }

        .card-footer {
          padding: 13px 21px;
          border-top: 1px solid #eee;
          background: #fafafa;
        }
      </style>

      <article class="card">
        ${image ? `<img class="card-image" src="${image}" alt="" />` : ''}
        <div class="card-body">
          <slot></slot>
        </div>
        <div class="card-footer">
          <slot name="footer"></slot>
        </div>
      </article>
    `;
    }
}

registerComponent('af-card', AfriCard);
export default AfriCard;
