/**
 * AfriCode UI Stat
 *
 * Metric summary card for dashboard statistics.
 * @module components/ui-stat
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUIStat extends AfriCodeComponent {
  static get observedAttributes() {
    return ['label', 'value', 'delta', 'trend'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const label = this.getAttribute('label') || 'Metric';
    const value = this.getAttribute('value') || '0';
    const delta = this.getAttribute('delta') || '';
    const trend = this.getAttribute('trend') || 'neutral';

    const trendColor = trend === 'positive' ? '#16a34a' : trend === 'negative' ? '#dc2626' : '#475569';

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: block; font-family: 'Inter', sans-serif; }
        .stat {
          display: grid;
          gap: 0.5rem;
          padding: 1.25rem;
          border-radius: 1rem;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          box-shadow: 0 12px 24px rgba(15, 23, 42, 0.06);
        }
        .label {
          font-size: 0.85rem;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .value {
          font-size: 2.25rem;
          font-weight: 800;
          color: #0f172a;
        }
        .delta {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          color: ${trendColor};
          font-size: 0.95rem;
          font-weight: 700;
        }
      </style>
      <div class="stat">
        <div class="label">${label}</div>
        <div class="value">${value}</div>
        ${delta ? html`<div class="delta">${delta}</div>` : ''}
      </div>
    `;
  }
}

registerComponent('af-ui-stat', AfriUIStat);
export default AfriUIStat;
