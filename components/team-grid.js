/**
 * Responsive team grid
 *
 * Displays slotted team profiles. This generic component is not a company roster.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriTeamGrid extends AfriCodeComponent {
  constructor() {
    super();
    this.render();
  }
  render() {
    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
        }
        ::slotted(.member) {
          background: #fff;
          padding: 1rem;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }
        ::slotted(.avatar) {
          width: 72px;
          height: 72px;
          border-radius: 999px;
          object-fit: cover;
        }
      </style>
      <div class="grid"><slot></slot></div>
    `;
  }
}

registerComponent('af-team-grid', AfriTeamGrid);
export default AfriTeamGrid;
