/**
 * AfriCode Dashboard Activity List
 *
 * Displays recent activity or event history in a dashboard card.
 * @module components/dashboard-activity-list
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriDashboardActivityList extends AfriCodeComponent {
  static get observedAttributes() {
    return ['title', 'empty-text'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const title = this.getAttribute('title') || 'Recent Activity';
    const emptyText = this.getAttribute('empty-text') || 'No recent activity available.';

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .activity-card {
          display: grid;
          gap: 1rem;
          padding: 1.5rem;
          border-radius: 24px;
          background: #ffffff;
          border: 1px solid rgba(15, 23, 42, 0.08);
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .title {
          margin: 0;
          font-size: 1rem;
          font-weight: 700;
          color: #0f172a;
        }

        .list {
          display: grid;
          gap: 0.5rem;
        }

        .item {
          padding: 0.95rem 1rem;
          border-radius: 18px;
          background: #f8fafc;
          border: 1px solid rgba(15, 23, 42, 0.04);
        }

        .item-title {
          font-size: 0.95rem;
          font-weight: 600;
          color: #0f172a;
          margin: 0 0 0.25rem;
        }

        .item-meta {
          margin: 0;
          color: #6b7280;
          font-size: 0.85rem;
        }

        .empty {
          color: #6b7280;
          font-size: 0.95rem;
          padding: 1rem 0;
        }
      </style>

      <div class="activity-card">
        <div class="header"><h3 class="title">${title}</h3></div>
        <div class="list">
          <slot>
            <div class="empty">${emptyText}</div>
          </slot>
        </div>
      </div>
    `;
  }
}

registerComponent('af-dashboard-activity-list', AfriDashboardActivityList);
export default AfriDashboardActivityList;
