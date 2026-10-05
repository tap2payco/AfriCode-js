/**
 * AfriCode Cart Drawer
 *
 * A slide-over cart drawer for e-commerce flows.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriCartDrawer extends AfriCodeComponent {
  constructor(){ super(); this.open=false; this.render(); }
  connectedCallback(){ this.shadowRoot.addEventListener('click',(e)=>{ if(e.target.matches('.close')) {this.close()} }) }
  openDrawer(){ this.open=true; this.render(); }
  close(){ this.open=false; this.render(); }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block}
      .backdrop{position:fixed;inset:0;background:rgba(2,6,23,0.5);display:${this.open?'block':'none'};z-index:1200}
      .drawer{position:fixed;right:0;top:0;height:100vh;width:360px;background:#fff;box-shadow:-20px 0 40px rgba(2,6,23,0.2);transform:translateX(${this.open?'0':'100%'});transition:transform 300ms}
      .header{padding:16px;display:flex;justify-content:space-between;align-items:center}
      .items{padding:16px;display:grid;gap:12px;overflow:auto;height:calc(100vh - 160px)}
      .footer{padding:16px;border-top:1px solid #eef2f7}
    </style>
    <div class="backdrop"><div class="drawer"><div class="header"><strong>Cart</strong><button class="close">✕</button></div><div class="items"><slot></slot></div><div class="footer"><button class="checkout">Checkout</button></div></div></div>
  `; this.shadowRoot.querySelector('.checkout')?.addEventListener('click',()=>this.emit('checkout')) }
}

registerComponent('af-cart-drawer', AfriCartDrawer);
export default AfriCartDrawer;
