/**
 * AfriCode Dashboard Topbar
 *
 * Top navigation bar for dashboard control and page context.
 * @module components/dashboard-topbar
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriDashboardTopbar extends AfriCodeComponent {
  static get observedAttributes() {
    return ['title', 'description'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const title = this.getAttribute('title') || 'Dashboard';
    const description = this.getAttribute('description') || '';

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          width: 100%;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.5rem;
          gap: 1rem;
          min-height: 72px;
          box-sizing: border-box;
        }

        .heading {
          display: grid;
          gap: 0.25rem;
        }

        .title {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 700;
          color: #0f172a;
        }

        .description {
          margin: 0;
          color: #475569;
          font-size: 0.95rem;
        }

        .actions {
          display: flex;
          gap: 0.75rem;
          align-items: center;
          flex-wrap: wrap;
        }
      </style>

      <div class="topbar">
        <div class="heading">
          <div class="title">${title}</div>
          ${description ? html`<div class="description">${description}</div>` : ''}
        </div>
        <div class="actions"><slot name="actions"></slot></div>
      </div>
    `;
  }
}

registerComponent('af-dashboard-topbar', AfriDashboardTopbar);
export default AfriDashboardTopbar;
