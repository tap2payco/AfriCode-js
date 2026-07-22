/**
 * AfriCode Video Player
 *
 * Lightweight video player wrapper.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriVideoPlayer extends AfriCodeComponent {
  static get observedAttributes(){return ['src','poster']}
  constructor(){ super(); this.render(); }
  attributeChangedCallback(){ this.render(); }
  render(){ const src=this.getAttribute('src')||''; const poster=this.getAttribute('poster')||''; this.shadowRoot.innerHTML = html`
    <style>
      video{width:100%;border-radius:12px;background:#000}
    </style>
    <video controls src="${src}" poster="${poster}"></video>
  ` }
}

registerComponent('af-video-player', AfriVideoPlayer);
export default AfriVideoPlayer;
