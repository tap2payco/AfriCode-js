/**
 * AfriCode Loading Spinner Component
 * 
 * Cultural loading indicators using spinning Adinkra symbols or geometric rotation.
 * 
 * @module components/loader
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriLoader extends AfriCodeComponent {
    static get observedAttributes() {
        return ['size', 'color', 'type'];
    }

    constructor() {
        super();
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const size = this.getAttribute('size') || '40';
        const color = this.getAttribute('color') || 'currentColor';
        const type = this.getAttribute('type') || 'spiral';

        const paths = {
            // African spiral (growth/life)
            spiral: `M25,25 m0,-20 a20,20 0 1,1 0,40 a20,20 0 1,1 0,-40 
               M25,25 m0,-15 a15,15 0 1,0 0,30 a15,15 0 1,0 0,-30`,
            // Geometric sun/star
            sun: `M25,5 L25,45 M5,25 L45,25 M11,11 L39,39 M39,11 L11,39`,
            // Diamond rotation
            diamond: `M25,5 L45,25 L25,45 L5,25 Z`
        };

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
          color: ${color};
        }
        .loader {
          width: ${size}px;
          height: ${size}px;
          animation: spin 1.5s linear infinite;
        }
        svg {
          width: 100%;
          height: 100%;
        }
        @keyframes spin {
          100% { transform: rotate(360deg); }
        }
        circle {
          opacity: 0.25;
        }
        path, line, rect {
          opacity: 0.75;
        }
      </style>
      <div class="loader">
        <svg viewBox="0 0 50 50">
          ${type === 'spiral'
                ? `<path d="${paths.spiral}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" />`
                : type === 'sun'
                    ? `<path d="${paths.sun}" stroke="currentColor" stroke-width="4" stroke-linecap="round" />`
                    : `<path d="${paths.diamond}" fill="none" stroke="currentColor" stroke-width="4" />`
            }
        </svg>
      </div>
    `;
    }
}

registerComponent('af-loader', AfriLoader);
export default AfriLoader;
