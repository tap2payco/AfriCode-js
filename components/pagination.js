/**
 * AfriCode Pagination
 *
 * Simple pagination control for lists.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriPagination extends AfriCodeComponent {
  static get observedAttributes(){return ['page','pages']}
  constructor(){super();this.render();}
  attributeChangedCallback(){this.render();}
  render(){const page=Number(this.getAttribute('page')||1);const pages=Number(this.getAttribute('pages')||1);
    this.shadowRoot.innerHTML=html`
      <style>
        :host{display:block}
        .wrap{display:flex;gap:8px}
        button{padding:6px 10px;border-radius:8px;border:1px solid #e5e7eb;background:white}
      </style>
      <div class="wrap">
        ${page>1?html`<button data-action="prev">Prev</button>`:''}
        <span>Page ${page} / ${pages}</span>
        ${page<pages?html`<button data-action="next">Next</button>`:''}
      </div>
    `;
    this.shadowRoot.querySelectorAll('button').forEach(b=>b.addEventListener('click',e=>{const a=e.currentTarget.getAttribute('data-action');this.emit('navigate',{action:a})}))
  }
}

registerComponent('af-pagination', AfriPagination);
export default AfriPagination;
