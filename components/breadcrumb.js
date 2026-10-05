/**
 * AfriCode Breadcrumb Component
 *
 * Simple breadcrumb trail for website navigation.
 * @module components/breadcrumb
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriBreadcrumb extends AfriCodeComponent {
  static get observedAttributes() {
    return ['separator'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const separator = this.getAttribute('separator') || '/';

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
          color: #475569;
          font-size: 0.9rem;
        }

        nav {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          align-items: center;
        }

        .crumb {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }

        .separator {
          color: #cbd5e1;
        }

        nav {
          --af-breadcrumb-separator: '${separator}';
        }

        ::slotted(a) {
          color: #0f172a;
          text-decoration: none;
          font-weight: 600;
        }

        ::slotted(a:hover) {
          text-decoration: underline;
        }
      </style>

      <nav aria-label="Breadcrumb">
        <slot></slot>
      </nav>
    `;
  }
}

registerComponent('af-breadcrumb', AfriBreadcrumb);
export default AfriBreadcrumb;
