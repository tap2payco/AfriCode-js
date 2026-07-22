/**
 * AfriCode Testimonial Component
 *
 * Card for customer quotes and endorsement sections.
 * @module components/testimonial
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriTestimonial extends AfriCodeComponent {
  static get observedAttributes() {
    return ['author', 'role', 'company'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const author = this.getAttribute('author') || 'Customer';
    const role = this.getAttribute('role') || 'Founder';
    const company = this.getAttribute('company') || ''; 

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
          color: #0f172a;
        }

        .testimonial {
          display: grid;
          gap: 1rem;
          padding: 1.75rem;
          border-radius: 24px;
          background: #ffffff;
          border: 1px solid rgba(15, 23, 42, 0.08);
          box-shadow: 0 16px 32px rgba(15, 23, 42, 0.06);
        }

        .quote {
          font-size: 1rem;
          line-height: 1.8;
          color: #475569;
          position: relative;
          padding-left: 1rem;
        }

        .quote::before {
          content: '“';
          position: absolute;
          left: 0;
          top: 0;
          font-size: 3rem;
          color: #1EB53A;
          line-height: 1;
        }

        .author {
          display: flex;
          flex-direction: column;
          gap: 0.125rem;
          color: #0f172a;
        }

        .name {
          font-weight: 700;
        }

        .meta {
          color: #64748b;
          font-size: 0.9rem;
        }
      </style>

      <article class="testimonial">
        <div class="quote"><slot></slot></div>
        <div class="author">
          <span class="name">${author}</span>
          <span class="meta">${role}${company ? ` · ${company}` : ''}</span>
        </div>
      </article>
    `;
  }
}

registerComponent('af-testimonial', AfriTestimonial);
export default AfriTestimonial;
