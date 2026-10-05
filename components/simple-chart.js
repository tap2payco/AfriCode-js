/**
 * AfriCode Simple Chart
 *
 * Tiny chart wrapper for simple bar/line charts using Canvas.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriSimpleChart extends AfriCodeComponent {
  static get observedAttributes(){return ['type','data']}
  constructor(){ super(); this.render(); }
  attributeChangedCallback(){ this.render(); }
  render(){ const type=this.getAttribute('type')||'bar'; const dataAttr=this.getAttribute('data')||'[]'; let data=[]; try{data=JSON.parse(dataAttr)}catch{/* malformed data attribute - render empty chart */}
    this.shadowRoot.innerHTML = html`
      <style>canvas{width:100%;height:200px}</style>
      <canvas></canvas>
    `; const canvas=this.shadowRoot.querySelector('canvas'); if(canvas){ const ctx=canvas.getContext('2d'); canvas.width=600; canvas.height=200; ctx.clearRect(0,0,canvas.width,canvas.height); if(type==='bar'){ const w=canvas.width/data.length; data.forEach((v,i)=>{ const h=(v/Math.max(...data))*150; ctx.fillStyle='#1EB53A'; ctx.fillRect(i*w+10,canvas.height-20-h,w-20,h) }) } }
  }
}

registerComponent('af-simple-chart', AfriSimpleChart);
export default AfriSimpleChart;
