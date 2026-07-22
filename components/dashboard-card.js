/**
 * AfriCode Dashboard Card
 *
 * A reusable dashboard surface for metrics, lists, and analytics.
 * @module components/dashboard-card
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriDashboardCard extends AfriCodeComponent {
  static get observedAttributes() {
    return ['title', 'variant'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const title = this.getAttribute('title') || '';
    const variant = this.getAttribute('variant') || 'surface';

    const styles = {
      surface: {
        background: '#ffffff',
        border: '1px solid rgba(15, 23, 42, 0.08)',
        shadow: '0 18px 36px rgba(15, 23, 42, 0.04)'
      },
      elevated: {
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
        border: '1px solid rgba(15, 23, 42, 0.12)',
        shadow: '0 24px 48px rgba(15, 23, 42, 0.08)'
      }
    };

    const cardStyle = styles[variant] || styles.surface;

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .card {
          background: ${cardStyle.background};
          border: ${cardStyle.border};
          border-radius: 24px;
          box-shadow: ${cardStyle.shadow};
          padding: 1.5rem;
          min-height: 100px;
          overflow: hidden;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .title {
          margin: 0;
          font-size: 1rem;
          font-weight: 700;
          color: #0f172a;
        }
      </style>

      <div class="card">
        ${title ? html`<div class="header"><h3 class="title">${title}</h3><slot name="header"></slot></div>` : ''}
        <div class="body"><slot></slot></div>
      </div>
    `;
  }
}

registerComponent('af-dashboard-card', AfriDashboardCard);
export default AfriDashboardCard;
