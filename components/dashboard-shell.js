/**
 * AfriCode Dashboard Shell
 *
 * A layout container for dashboard applications.
 * Use slots for sidebar, topbar, and page content.
 * @module components/dashboard-shell
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriDashboardShell extends AfriCodeComponent {
  static get observedAttributes() {
    return ['sidebar-width', 'topbar-height'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const sidebarWidth = this.getAttribute('sidebar-width') || '280px';
    const topbarHeight = this.getAttribute('topbar-height') || '72px';

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          min-height: 100vh;
          font-family: 'Inter', system-ui, sans-serif;
          color: var(--af-text, #0f172a);
          background: var(--af-bg, #f8fafc);
        }

        .dashboard-shell {
          display: grid;
          grid-template-columns: ${sidebarWidth} minmax(0, 1fr);
          grid-template-rows: ${topbarHeight} minmax(0, 1fr);
          min-height: 100vh;
          gap: 1rem;
        }

        .sidebar {
          grid-row: 1 / span 2;
          background: transparent;
        }

        .topbar {
          grid-column: 2 / 3;
          position: sticky;
          top: 0;
          z-index: 10;
          background: var(--af-surface, #ffffff);
          border-bottom: 1px solid rgba(15, 23, 42, 0.08);
          box-shadow: 0 4px 18px rgba(15, 23, 42, 0.04);
        }

        .content {
          grid-column: 2 / 3;
          padding: 24px;
          min-height: calc(100vh - ${topbarHeight});
          background: transparent;
          overflow: hidden;
        }

        ::slotted([slot="sidebar"]) {
          height: 100%;
        }
      </style>

      <div class="dashboard-shell">
        <aside class="sidebar"><slot name="sidebar"></slot></aside>
        <header class="topbar"><slot name="topbar"></slot></header>
        <main class="content"><slot></slot></main>
      </div>
    `;
  }
}

registerComponent('af-dashboard-shell', AfriDashboardShell);
export default AfriDashboardShell;
