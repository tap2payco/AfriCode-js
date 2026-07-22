/**
 * AfriCode FAQ Accordion
 *
 * Simple accordion for FAQ sections.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriFAQAccordion extends AfriCodeComponent {
  constructor(){ super(); this.render(); }
  connectedCallback(){ this.shadowRoot.addEventListener('click',(e)=>{ if(e.target.matches('.q')){ const p=e.target.nextElementSibling; p.hidden=!p.hidden}})}
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block}
      .q{cursor:pointer;padding:12px;border-radius:8px;background:#f8fafc}
      .a{padding:12px}
    </style>
    <slot></slot>
  `}
}

registerComponent('af-faq-accordion', AfriFAQAccordion);
export default AfriFAQAccordion;
