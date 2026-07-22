/**
 * AfriCode Gallery
 *
 * Responsive image gallery grid with lightbox slot support.
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriGallery extends AfriCodeComponent {
  constructor(){ super(); this.render(); }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      :host{display:block}
      .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
      ::slotted(img){width:100%;height:160px;object-fit:cover;border-radius:12px}
    </style>
    <div class="grid"><slot></slot></div>
  `}
}

registerComponent('af-gallery', AfriGallery);
export default AfriGallery;
