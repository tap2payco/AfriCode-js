/**
 * AfriCode Carousel
 *
 * Minimal image/content carousel with navigation.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriCarousel extends AfriCodeComponent {
  constructor(){ super(); this._idx=0; this.render(); }
  connectedCallback(){ this._bind(); }
  _bind(){ this.shadowRoot.addEventListener('click', (e)=>{ const t=e.target; if(t.matches('.next')){this.next();} if(t.matches('.prev')){this.prev();}}); }
  next(){ const items=this.shadowRoot.querySelectorAll('.slide'); if(items.length===0) {return;} items[this._idx].classList.remove('active'); this._idx=(this._idx+1)%items.length; items[this._idx].classList.add('active'); }
  prev(){ const items=this.shadowRoot.querySelectorAll('.slide'); if(items.length===0) {return;} items[this._idx].classList.remove('active'); this._idx=(this._idx-1+items.length)%items.length; items[this._idx].classList.add('active'); }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block;position:relative;overflow:hidden}
      .slides{display:flex}
      .slide{min-width:100%;transition:transform 300ms ease;display:none}
      .slide.active{display:block}
      .nav{position:absolute;top:50%;transform:translateY(-50%);width:100%;display:flex;justify-content:space-between;padding:0 1rem}
      .btn{background:rgba(0,0,0,0.4);border:none;color:white;padding:0.5rem 0.7rem;border-radius:8px;cursor:pointer}
    </style>
    <div class="viewport">
      <slot></slot>
    </div>
    <div class="nav"><button class="btn prev">‹</button><button class="btn next">›</button></div>
  `; }
}

registerComponent('af-carousel', AfriCarousel);
export default AfriCarousel;
