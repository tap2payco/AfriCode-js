/**
 * AfriCode Footer Component
 *
 * Flexible website footer with logo, links, and legal slot.
 * @module components/footer
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriFooter extends AfriCodeComponent {
  static get observedAttributes() {
    return ['company', 'year'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const company = this.getAttribute('company') || 'AfriCode';
    const year = this.getAttribute('year') || new Date().getFullYear();

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          width: 100%;
          box-sizing: border-box;
          background: #0f172a;
          color: #e2e8f0;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .footer {
          padding: 48px 5%;
          max-width: 1280px;
          margin: 0 auto;
          display: grid;
          gap: 2rem;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        }

        .brand {
          display: grid;
          gap: 0.75rem;
        }

        .brand h3 {
          margin: 0;
          font-size: 1.25rem;
          color: #ffffff;
        }

        .links {
          display: grid;
          gap: 0.5rem;
        }

        .links slot {
          display: grid;
          gap: 0.5rem;
        }

        a {
          color: #94a3b8;
          text-decoration: none;
        }

        a:hover {
          color: #ffffff;
        }

        .bottom {
          grid-column: 1 / -1;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(226, 232, 240, 0.12);
          color: #94a3b8;
          font-size: 0.95rem;
        }
      </style>

      <footer class="footer">
        <div class="brand">
          <h3>${company}</h3>
          <slot name="description"></slot>
        </div>
        <div class="links">
          <slot name="links"></slot>
        </div>
        <div class="links">
          <slot name="resources"></slot>
        </div>
        <div class="bottom">
          <span>© ${year} ${company}. All rights reserved.</span>
          <slot name="legal"></slot>
        </div>
      </footer>
    `;
  }
}

registerComponent('af-footer', AfriFooter);
export default AfriFooter;
