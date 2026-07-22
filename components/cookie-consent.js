/**
 * AfriCode Cookie Consent
 *
 * Simple cookie consent bar.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriCookieConsent extends AfriCodeComponent {
  constructor(){ super(); this.visible=!localStorage.getItem('af_cookie'); this.render(); }
  connectedCallback(){ this.shadowRoot.addEventListener('click',(e)=>{ if(e.target.matches('.accept')){ localStorage.setItem('af_cookie','1'); this.visible=false; this.render(); this.emit('consent', {accepted:true}) }}) }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block}
      .bar{position:fixed;left:16px;right:16px;bottom:16px;padding:12px;border-radius:12px;background:#111;color:#fff;display:${this.visible?'flex':'none'};justify-content:space-between;align-items:center;gap:12px}
      button{background:#1EB53A;border:none;padding:8px 12px;border-radius:8px;color:#fff}
    </style>
    <div class="bar"><div>We use cookies to improve your experience.</div><div><button class="accept">Accept</button></div></div>
  ` }
}

registerComponent('af-cookie-consent', AfriCookieConsent);
export default AfriCookieConsent;
