/**
 * AfriCode Pricing Card Component
 *
 * Pricing plan card for SaaS and business websites.
 * @module components/pricing-card
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriPricingCard extends AfriCodeComponent {
  static get observedAttributes() {
    return ['title', 'price', 'frequency', 'highlight'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const title = this.getAttribute('title') || 'Standard';
    const price = this.getAttribute('price') || '$49';
    const frequency = this.getAttribute('frequency') || 'per month';
    const highlight = this.hasAttribute('highlight');

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .card {
          display: grid;
          gap: 1rem;
          padding: 1.75rem;
          border-radius: 28px;
          background: ${highlight ? 'linear-gradient(180deg, #1EB53A, #0f172a)' : '#ffffff'};
          color: ${highlight ? '#ffffff' : '#0f172a'};
          border: 1px solid rgba(15, 23, 42, 0.08);
          box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
        }

        .title {
          margin: 0;
          font-size: 1.2rem;
          font-weight: 700;
        }

        .price {
          font-size: 2.75rem;
          font-weight: 800;
          line-height: 1;
        }

        .frequency {
          color: ${highlight ? 'rgba(255,255,255,0.8)' : '#64748b'};
          font-size: 0.95rem;
          margin-top: -0.25rem;
        }

        .features {
          display: grid;
          gap: 0.75rem;
        }

        ::slotted(.feature) {
          color: ${highlight ? '#e2e8f0' : '#475569'};
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .footer {
          margin-top: 1rem;
        }
      </style>

      <div class="card">
        <div>
          <h3 class="title">${title}</h3>
          <div class="price">${price}</div>
          <div class="frequency">${frequency}</div>
        </div>
        <div class="features">
          <slot></slot>
        </div>
        <div class="footer"><slot name="action"></slot></div>
      </div>
    `;
  }
}

registerComponent('af-pricing-card', AfriPricingCard);
export default AfriPricingCard;
