/**
 * AfriCode CTA Banner
 *
 * Simple call-to-action banner for marketing pages.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriCTABanner extends AfriCodeComponent {
  static get observedAttributes() { return ['title','subtitle','cta-text']; }
  constructor(){ super(); this.render(); }
  attributeChangedCallback(){ this.render(); }
  render(){
    const title = this.getAttribute('title') || 'Get started today';
    const subtitle = this.getAttribute('subtitle') || '';
    const cta = this.getAttribute('cta-text') || 'Try for free';
    this.shadowRoot.innerHTML = html`
      <style>
        :host{display:block;font-family:Inter,system-ui,sans-serif}
        .banner{display:flex;gap:1rem;align-items:center;justify-content:space-between;padding:1.25rem;border-radius:12px;background:linear-gradient(90deg,#1EB53A,#FCD116);color:#08111a}
        .text{display:flex;flex-direction:column}
        .title{font-weight:800;font-size:1.125rem}
        .subtitle{font-size:0.95rem;color:rgba(8,17,26,0.8)}
        .cta{background:rgba(255,255,255,0.12);border:none;padding:0.6rem 1rem;border-radius:8px;color:inherit;cursor:pointer}
      </style>
      <div class="banner">
        <div class="text">
          <div class="title">${title}</div>
          ${subtitle?html`<div class="subtitle">${subtitle}</div>`:''}
        </div>
        <button class="cta">${cta}</button>
      </div>
    `;
  }
}

registerComponent('af-cta-banner', AfriCTABanner);
export default AfriCTABanner;
