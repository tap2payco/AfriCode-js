/**
 * AfriCode File Uploader
 *
 * Simple drag-and-drop file uploader component.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriFileUploader extends AfriCodeComponent {
  constructor(){ super(); this.render(); }
  connectedCallback(){ const area=this.shadowRoot.getElementById('drop'); ['dragover','dragleave','drop'].forEach(ev=>area.addEventListener(ev,(e)=>{e.preventDefault();if(ev==='drop'){const files=Array.from(e.dataTransfer.files);this.emit('files',files)}})) }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block}
      .drop{padding:20px;border:2px dashed #e5e7eb;border-radius:12px;text-align:center}
    </style>
    <div id="drop" class="drop">Drop files here or click to select</div>
  ` }
}

registerComponent('af-file-uploader', AfriFileUploader);
export default AfriFileUploader;
