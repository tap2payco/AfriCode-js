/**
 * AfriCode Filter Bar
 *
 * Simple filter controls for listing pages.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriFilterBar extends AfriCodeComponent {
  constructor(){ super(); this.render(); }
  connectedCallback(){ this.shadowRoot.addEventListener('change', (e)=>{ this.emit('filter-change', {name: e.target.name, value: e.target.value}) }) }
  render(){ this.shadowRoot.innerHTML = html`
    <style> .wrap{display:flex;gap:8px;flex-wrap:wrap} select,input{padding:8px;border-radius:8px;border:1px solid #e5e7eb} </style>
    <div class="wrap"><slot></slot></div>
  ` }
}

registerComponent('af-filter-bar', AfriFilterBar);
export default AfriFilterBar;
