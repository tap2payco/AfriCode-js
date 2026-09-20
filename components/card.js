/**
 * AfriCode Simple Card Component
 *
 * Versatile content card for various use cases.
 * Suitable for: Product cards, Blog posts, Team members, Stats
 *
 * @module components/card
 */

import { AfriCodeComponent, registerComponent } from './base.js';
import { html } from '../core/html.js';

export class AfriCard extends AfriCodeComponent {
  static get observedAttributes() {
    return ['theme', 'variant', 'clickable', 'image'];
  }

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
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
      ndebele: { accent: '#4169E1', border: '#4169E1' },
    };
    const t = themes[theme] || themes.default;

    const variantStyles = {
      elevated: 'box-shadow: 0 2px 12px rgba(0,0,0,0.1);',
      outlined: `border: 2px solid ${t.border};`,
      flat: 'background: #f8f9fa;',
    };
    const variantStyle = variantStyles[variant] || variantStyles.elevated;

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          font-family: var(--font-body, 'Inter', sans-serif);
        }

        .card {
          ${variantStyle}
          background: var(--glass-bg, rgba(15, 23, 42, 0.7));
          backdrop-filter: blur(var(--glass-blur, 12px));
          border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.1));
          border-radius: var(--radius-lg, 16px);
          overflow: hidden;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          ${clickable ? 'cursor: pointer;' : ''}
        }

        .card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at top left, rgba(255,255,255,0.05), transparent);
          pointer-events: none;
        }

        ${clickable
          ? `
          .card:hover {
            transform: translateY(-8px);
            border-color: rgba(252, 209, 22, 0.4);
            box-shadow: 0 20px 40px rgba(0,0,0,0.4);
          }
        `
          : ''}

        .card-image {
          width: 100%;
          height: 200px;
          object-fit: cover;
          border-bottom: 1px solid var(--glass-border);
        }

        .card-body {
          padding: 32px;
        }

        ::slotted(h1), ::slotted(h2), ::slotted(h3), ::slotted(h4) {
          margin: 0 0 12px 0;
          font-family: 'Outfit', sans-serif;
          font-weight: 700;
          color: var(--text-primary, #fff);
          letter-spacing: -0.02em;
        }

        ::slotted(p) {
          margin: 0;
          color: var(--text-muted, #94a3b8);
          line-height: 1.6;
          font-size: 0.95rem;
        }

        .card-footer {
          padding: 20px 32px;
          background: rgba(0,0,0,0.2);
          border-top: 1px solid var(--glass-border);
        }
      </style>

      <article class="card">
        ${image ? html`<img class="card-image" src="${image}" alt="" />` : ''}
        <div class="card-body">
          <slot></slot>
        </div>
        ${this.querySelector('[slot="footer"]')
          ? html`
              <div class="card-footer">
                <slot name="footer"></slot>
              </div>
            `
          : ''}
      </article>
    `;
  }
}

registerComponent('af-card', AfriCard);
export default AfriCard;
