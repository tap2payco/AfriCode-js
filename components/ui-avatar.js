/**
 * AfriCode UI Avatar
 *
 * User avatar component with initials fallback and optional badge.
 * @module components/ui-avatar
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUIAvatar extends AfriCodeComponent {
  static get observedAttributes() {
    return ['src', 'initials', 'size', 'badge'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const src = this.getAttribute('src');
    const initials = this.getAttribute('initials') || 'AC';
    const size = this.getAttribute('size') || 'md';
    const dimensions = size === 'sm' ? '32px' : size === 'lg' ? '64px' : '48px';
    const badge = this.getAttribute('badge');

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: inline-flex; }

        .avatar {
          position: relative;
          width: ${dimensions};
          height: ${dimensions};
          border-radius: 999px;
          overflow: hidden;
          background: linear-gradient(135deg, #1eb53a, #fcd116);
          color: #fff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: ${size === 'sm' ? '0.85rem' : size === 'lg' ? '1.25rem' : '1rem'};
        }

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .badge {
          position: absolute;
          bottom: -2px;
          right: -2px;
          background: #2563eb;
          color: #fff;
          border-radius: 999px;
          padding: 0.15rem 0.45rem;
          font-size: 0.65rem;
          font-weight: 700;
        }
      </style>

      <div class="avatar">
        ${src ? html`<img src="${src}" alt="Avatar" />` : html`<span>${initials}</span>`}
        ${badge ? html`<span class="badge">${badge}</span>` : ''}
      </div>
    `;
  }
}

registerComponent('af-ui-avatar', AfriUIAvatar);
export default AfriUIAvatar;
