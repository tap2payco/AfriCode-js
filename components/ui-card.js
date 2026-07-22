/**
 * AfriCode UI Card
 *
 * A lightweight card component for content grouping.
 * Provides subtle elevation and variant support.
 *
 * @module components/ui-card
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUICard extends AfriCodeComponent {
  static get observedAttributes() {
    return ['variant', 'bordered', 'clickable'];
  }

  constructor() {
    super();
    this.render();
  }

  connectedCallback() {
    this.loadStyles();
    if (this.hasAttribute('clickable')) {
      this.shadowRoot.querySelector('.card')?.addEventListener('click', () => {
        this.emit('af-ui-card-click');
      });
    }
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const variant = this.getAttribute('variant') || 'elevated';
    const bordered = this.hasAttribute('bordered');
    const clickable = this.hasAttribute('clickable');

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: block; }

        .card {
          border-radius: 1rem;
          padding: 1.5rem;
          background: #ffffff;
          color: #0f172a;
          transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
          border: 1px solid transparent;
          box-shadow: 0 16px 32px rgba(15, 23, 42, 0.08);
        }

        .card.elevated { background: #fff; }
        .card.flat { background: #f8fafc; box-shadow: none; }
        .card.outlined { background: #fff; border-color: #e2e8f0; box-shadow: none; }

        .card:hover:not(.disabled) {
          transform: translateY(-2px);
        }

        :host([bordered]) .card { border-color: #cbd5e1; }

        :host([clickable]) .card { cursor: pointer; }
      </style>

      <article class="card ${variant}">
        <slot></slot>
      </article>
    `;
  }
}

registerComponent('af-ui-card', AfriUICard);
export default AfriUICard;
