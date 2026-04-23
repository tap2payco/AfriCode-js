/**
 * AfriCode Data Table Component
 * 
 * Sortable, paginated data table with cultural theming.
 * Suitable for: Finance dashboards, Admin panels, Healthcare records, Inventory
 * 
 * @module components/table
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriTable extends AfriCodeComponent {
    static get observedAttributes() {
        return ['theme', 'striped', 'hoverable'];
    }

    constructor() {
        super();
        this._columns = [];
        this._data = [];
        this._sortColumn = null;
        this._sortDirection = 'asc';
        this.render();
    }

    set columns(cols) {
        this._columns = cols;
        this.render();
    }

    set data(rows) {
        this._data = rows;
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    _handleSort(column) {
        if (this._sortColumn === column) {
            this._sortDirection = this._sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this._sortColumn = column;
            this._sortDirection = 'asc';
        }
        this.emit('af-sort', { column, direction: this._sortDirection });
        this.render();
    }

    _getSortedData() {
        if (!this._sortColumn) {return this._data;}

        return [...this._data].sort((a, b) => {
            const aVal = a[this._sortColumn];
            const bVal = b[this._sortColumn];
            const modifier = this._sortDirection === 'asc' ? 1 : -1;

            if (typeof aVal === 'number') {
                return (aVal - bVal) * modifier;
            }
            return String(aVal).localeCompare(String(bVal)) * modifier;
        });
    }

    render() {
        const theme = this.getAttribute('theme') || 'tanzania';
        const striped = this.hasAttribute('striped');
        const hoverable = this.hasAttribute('hoverable');

        const themes = {
            tanzania: { header: '#1EB53A', text: '#FFFFFF', accent: '#FCD116' },
            maasai: { header: '#8B0000', text: '#FFFFFF', accent: '#FF0000' },
            ndebele: { header: '#4169E1', text: '#FFFFFF', accent: '#FFD700' }
        };
        const t = themes[theme] || themes.tanzania;
        const sortedData = this._getSortedData();

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .table-container {
          overflow-x: auto;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        table {
          width: 100%;
          border-collapse: collapse;
          background: white;
        }

        th {
          background: ${t.header};
          color: ${t.text};
          padding: 13px;
          text-align: left;
          font-weight: 600;
          cursor: pointer;
          user-select: none;
          white-space: nowrap;
        }

        th:hover {
          filter: brightness(1.1);
        }

        th .sort-icon {
          margin-left: 5px;
          opacity: 0.7;
        }

        td {
          padding: 13px;
          border-bottom: 1px solid #eee;
        }

        ${striped ? `
          tbody tr:nth-child(even) {
            background: #f8f9fa;
          }
        ` : ''}

        ${hoverable ? `
          tbody tr:hover {
            background: ${t.accent}20;
          }
        ` : ''}

        .empty-state {
          text-align: center;
          padding: 34px;
          color: #888;
        }
      </style>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              ${this._columns.map(col => `
                <th data-column="${col.key}">
                  ${col.label}
                  <span class="sort-icon">
                    ${this._sortColumn === col.key ? (this._sortDirection === 'asc' ? '↑' : '↓') : '↕'}
                  </span>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${sortedData.length ? sortedData.map(row => `
              <tr>
                ${this._columns.map(col => `<td>${row[col.key] ?? ''}</td>`).join('')}
              </tr>
            `).join('') : `
              <tr>
                <td colspan="${this._columns.length}" class="empty-state">No data available</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    `;

        // Add sort listeners
        this.shadowRoot.querySelectorAll('th').forEach(th => {
            th.addEventListener('click', () => {
                this._handleSort(th.dataset.column);
            });
        });
    }
}

registerComponent('af-table', AfriTable);
export default AfriTable;
