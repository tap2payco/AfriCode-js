/**
 * AfriCode UI Tag
 *
 * Simple inline tag for metadata, status, and category labels.
 * @module components/ui-tag
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUITag extends AfriCodeComponent {
  static get observedAttributes() {
    return ['variant', 'size'];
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
    const sizes = {
      sm: '0.25rem 0.6rem',
      md: '0.35rem 0.8rem',
      lg: '0.5rem 1rem'
    };

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: inline-block; font-family: 'Inter', sans-serif; }

        .tag {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          padding: ${sizes[size]};
          border-radius: 999px;
          font-size: ${size === 'sm' ? '0.75rem' : size === 'lg' ? '0.95rem' : '0.85rem'};
          font-weight: 600;
          color: #111827;
          background: #f8fafc;
          border: 1px solid rgba(15, 23, 42, 0.08);
        }

        .tag.primary { background: #dbeafe; color: #1e40af; }
        .tag.success { background: #d1fae5; color: #14532d; }
        .tag.warning { background: #fde68a; color: #92400e; }
        .tag.danger { background: #fecaca; color: #991b1b; }
        .tag.secondary { background: #f3f4f6; color: #1f2937; }
      </style>

      <span class="tag ${variant}"><slot></slot></span>
    `;
  }
}

registerComponent('af-ui-tag', AfriUITag);
export default AfriUITag;
