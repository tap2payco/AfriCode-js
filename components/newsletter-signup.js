/**
 * AfriCode Newsletter Signup
 *
 * Simple email capture component.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriNewsletterSignup extends AfriCodeComponent {
  constructor(){ super(); this.render(); }
  connectedCallback(){ this.shadowRoot.querySelector('form')?.addEventListener('submit',(e)=>{e.preventDefault();const f=new FormData(e.target);this.emit('subscribe',Object.fromEntries(f.entries()))}) }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block}
      form{display:flex;gap:8px}
      input{flex:1;padding:10px;border-radius:8px;border:1px solid #e5e7eb}
      button{padding:10px;border-radius:8px;background:#1EB53A;color:white;border:none}
    </style>
    <form><input name="email" type="email" placeholder="Your email" required/><button>Subscribe</button></form>
  `}
}

registerComponent('af-newsletter-signup', AfriNewsletterSignup);
export default AfriNewsletterSignup;
