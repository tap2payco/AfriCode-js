/**
 * AfriCode Feature Grid Component
 *
 * Responsive feature tiles for website marketing sections.
 * @module components/feature-grid
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriFeatureGrid extends AfriCodeComponent {
  static get observedAttributes() {
    return ['columns'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const columns = this.getAttribute('columns') || '3';

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          width: 100%;
          box-sizing: border-box;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .grid {
          display: grid;
          gap: 1.5rem;
          grid-template-columns: repeat(${columns}, minmax(0, 1fr));
        }

        @media (max-width: 1024px) {
          .grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }

        ::slotted(.feature-card) {
          display: grid;
          gap: 0.75rem;
          padding: 1.5rem;
          border-radius: 24px;
          background: #ffffff;
          /* The card forces a white panel, so it must set its own text colour.
             Inheriting the host page's colour makes slotted content invisible
             on any dark-themed page. */
          color: #1a1a1a;
          border: 1px solid rgba(15, 23, 42, 0.08);
          box-shadow: 0 12px 32px rgba(15, 23, 42, 0.04);
        }

        ::slotted(.feature-card h3) {
          margin: 0;
          font-size: 1.1rem;
          color: #0f172a;
        }

        ::slotted(.feature-card p) {
          margin: 0;
          color: #475569;
          line-height: 1.7;
        }
      </style>

      <div class="grid">
        <slot></slot>
      </div>
    `;
  }
}

registerComponent('af-feature-grid', AfriFeatureGrid);
export default AfriFeatureGrid;
