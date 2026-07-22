/**
 * AfriCode Product Card
 *
 * Product display card for e-commerce pages.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriProductCard extends AfriCodeComponent {
  static get observedAttributes() { return ['title','price','image','currency']; }
  constructor(){ super(); this.render(); }
  attributeChangedCallback(){ this.render(); }
  render(){
    const title = this.getAttribute('title') || 'Product';
    const price = this.getAttribute('price') || '0';
    const image = this.getAttribute('image') || '';
    const currency = this.getAttribute('currency') || '$';
    this.shadowRoot.innerHTML = html`
      <style>
        :host{display:block;font-family:Inter,system-ui,sans-serif}
        .card{background:#fff;border-radius:12px;padding:12px;display:grid;gap:8px}
        .media{height:180px;border-radius:8px;background:#f3f4f6;overflow:hidden}
        .media img{width:100%;height:100%;object-fit:cover}
        .meta{display:flex;justify-content:space-between;align-items:center}
        .title{font-weight:700}
        .price{font-weight:800}
        .actions{display:flex;gap:8px}
        button{padding:8px 12px;border-radius:8px;border:none;background:#1EB53A;color:white;cursor:pointer}
      </style>
      <div class="card">
        <div class="media">${image?html`<img src="${image}" alt="${title}"/>` : ''}</div>
        <div class="meta"><div class="title">${title}</div><div class="price">${currency}${price}</div></div>
        <div class="actions"><button class="add">Add to cart</button><button class="view">View</button></div>
      </div>
    `;
    this.shadowRoot.querySelector('.add')?.addEventListener('click',()=>this.emit('add-to-cart',{title,price,currency}))
  }
}

registerComponent('af-product-card', AfriProductCard);
export default AfriProductCard;
