/**
 * AfriCode UI Badge
 *
 * A minimal badge component for status labels and counters.
 * @module components/ui-badge
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUIBadge extends AfriCodeComponent {
  static get observedAttributes() {
    return ['variant', 'size', 'pill'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const variant = this.getAttribute('variant') || 'secondary';
    const size = this.getAttribute('size') || 'md';
    const pill = this.hasAttribute('pill');

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: inline-block; font-family: 'Inter', system-ui, sans-serif; }

        .badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          border-radius: ${pill ? '999px' : '0.6rem'};
          padding: ${size === 'sm' ? '0.25rem 0.65rem' : size === 'lg' ? '0.55rem 1rem' : '0.4rem 0.8rem'};
          font-size: ${size === 'sm' ? '0.75rem' : size === 'lg' ? '0.95rem' : '0.85rem'};
          font-weight: 700;
          color: #111827;
          background: var(--af-ui-badge-bg, #e2e8f0);
          border: 1px solid transparent;
          white-space: nowrap;
        }

        .badge.primary { background: #2563eb; color: #ffffff; }
        .badge.success { background: #16a34a; color: #ffffff; }
        .badge.warning { background: #f59e0b; color: #0f172a; }
        .badge.danger { background: #dc2626; color: #ffffff; }
        .badge.secondary { background: #f8fafc; color: #0f172a; }
      </style>

      <span class="badge ${variant}"><slot></slot></span>
    `;
  }
}

registerComponent('af-ui-badge', AfriUIBadge);
export default AfriUIBadge;
