/**
 * AfriCode Stepper
 *
 * Multi-step wizard component.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriStepper extends AfriCodeComponent {
  constructor(){ super(); this._step=0; this.render(); }
  next(){ this._step++; this.render(); this.emit('step-change',{step:this._step}) }
  prev(){ this._step=Math.max(0,this._step-1); this.render(); this.emit('step-change',{step:this._step}) }
  render(){ const steps=Array.from(this.querySelectorAll('[slot="step"]')); const labels=steps.map(s=>s.getAttribute('label')||'Step');
    this.shadowRoot.innerHTML=html`
      <style>
        :host{display:block}
        .nav{display:flex;gap:8px;margin-bottom:12px}
        .panel{padding:12px;border-radius:8px;background:#fff}
        button{padding:8px 10px;border-radius:8px;background:#1EB53A;border:none;color:white}
      </style>
      <div class="nav">${labels.map((l,i)=>`<div>${i+1}. ${l}</div>`).join('')}</div>
      <div class="panel">${steps[this._step]?.innerHTML||''}</div>
      <div style="margin-top:12px"><button class="prev">Prev</button><button class="next" style="margin-left:8px">Next</button></div>
    `; this.shadowRoot.querySelector('.next')?.addEventListener('click',()=>this.next()); this.shadowRoot.querySelector('.prev')?.addEventListener('click',()=>this.prev()) }
}

registerComponent('af-stepper', AfriStepper);
export default AfriStepper;
