/**
 * AfriCode Search Box
 *
 * Search input with debounced emit for live search.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriSearchBox extends AfriCodeComponent {
  constructor(){ super(); this._deb=null; this.render(); }
  connectedCallback(){ this.shadowRoot.getElementById('q').addEventListener('input', (e)=>{ clearTimeout(this._deb); this._deb=setTimeout(()=>this.emit('search',{q:e.target.value}),300) }) }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block}
      .wrap{display:flex;gap:8px}
      input{padding:10px;border-radius:8px;border:1px solid #e5e7eb;flex:1}
      button{padding:10px;border-radius:8px;background:#0f172a;color:white;border:none}
    </style>
    <div class="wrap"><input id="q" placeholder="Search..."/><button aria-hidden>🔍</button></div>
  `}
}

registerComponent('af-search-box', AfriSearchBox);
export default AfriSearchBox;
