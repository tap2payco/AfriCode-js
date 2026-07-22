/**
 * AfriCode Dashboard Metric
 *
 * Summary tile for key performance indicators.
 * @module components/dashboard-metric
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriDashboardMetric extends AfriCodeComponent {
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
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .metric {
          display: grid;
          gap: 0.5rem;
          padding: 1.25rem;
          border-radius: 24px;
          background: #ffffff;
          border: 1px solid rgba(15, 23, 42, 0.08);
        }

        .label {
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .value {
          font-size: 2rem;
          font-weight: 800;
          color: #0f172a;
        }

        .delta {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-weight: 700;
          color: ${trendColor};
          font-size: 0.92rem;
        }
      </style>

      <div class="metric">
        <div class="label">${label}</div>
        <div class="value">${value}</div>
        ${delta ? html`<div class="delta">${delta}</div>` : ''}
      </div>
    `;
  }
}

registerComponent('af-dashboard-metric', AfriDashboardMetric);
export default AfriDashboardMetric;
