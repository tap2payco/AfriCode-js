/**
 * AfriCode Contact Form
 *
 * Ready-to-use contact form with basic validation.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriContactForm extends AfriCodeComponent {
  constructor(){ super(); this.render(); }
  connectedCallback(){ this.shadowRoot.addEventListener('submit',(e)=>{ if(e.target.matches('form')) {this._onSubmit(e)} }, true); }
  async _onSubmit(e){ e.preventDefault(); const data=new FormData(e.target); this.emit('submit', Object.fromEntries(data.entries())); }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block}
      form{display:grid;gap:8px}
      input,textarea{padding:10px;border-radius:8px;border:1px solid #e5e7eb}
      button{padding:10px;border-radius:8px;background:#1EB53A;color:white;border:none}
    </style>
    <form><input name="name" placeholder="Name" required/><input name="email" placeholder="Email" type="email" required/><textarea name="message" placeholder="Message" rows="4" required></textarea><button type="submit">Send</button></form>
  `}
}

registerComponent('af-contact-form', AfriContactForm);
export default AfriContactForm;
