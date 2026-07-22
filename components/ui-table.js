/**
 * AfriCode UI Table
 *
 * A styled table component for dashboard and data display.
 * @module components/ui-table
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUITable extends AfriCodeComponent {
  static get observedAttributes() {
    return ['striped', 'bordered', 'compact'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const striped = this.hasAttribute('striped');
    const bordered = this.hasAttribute('bordered');
    const compact = this.hasAttribute('compact');

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: block; overflow-x: auto; }
        table {
          width: 100%;
          border-collapse: collapse;
          min-width: 100%;
          font-family: 'Inter', system-ui, sans-serif;
          color: #0f172a;
        }
        th, td {
          padding: ${compact ? '0.75rem' : '1rem'};
          text-align: left;
          border-bottom: 1px solid #e5e7eb;
        }
        th {
          font-size: 0.85rem;
          font-weight: 700;
          color: #334155;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        tbody tr {
          background: #fff;
        }
        tbody tr:nth-child(even) {
          background: ${striped ? '#f8fafc' : '#fff'};
        }
        table.bordered th, table.bordered td {
          border: 1px solid #e5e7eb;
        }
      </style>
      <table class="${bordered ? 'bordered' : ''}">
        <slot></slot>
      </table>
    `;
  }
}

registerComponent('af-ui-table', AfriUITable);
export default AfriUITable;
