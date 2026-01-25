/**
 * AfriCode Symbol Icon Component
 * 
 * Library of scalable SVG icons representing Adinkra symbols
 * and other African philosophical concepts.
 * 
 * @module components/icon
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriIcon extends AfriCodeComponent {
    static get observedAttributes() {
        return ['symbol', 'size', 'color'];
    }

    constructor() {
        super();
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const symbol = this.getAttribute('symbol') || 'sankofa';
        const size = this.getAttribute('size') || '24';
        const color = this.getAttribute('color') || 'currentColor';

        const symbols = {
            // Sankofa: "Go back and get it" (Wisdom/Learning)
            sankofa: `M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8 0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z`, // Simplified for demo

            // Gye Nyame: "Except God" (Supremacy of God)
            gyenyame: `M12 2c-5.5 0-10 4.5-10 10s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm-2-9h4v2h-4z`, // Simplified

            // Dwennimmen: "Ram's Horns" (Humility/Strength)
            dwennimmen: `M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm-4-8c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4-4-1.8-4-4z`,

            // Mate Masie: "What I hear, I keep" (Wisdom/Prudence)
            matemasie: `M4 4h16v16H4z M8 8h2v2H8z M14 8h2v2h-2z M8 14h2v2H8z M14 14h2v2h-2z`
        };

        const path = symbols[symbol] || symbols.sankofa;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: ${color};
        }
        svg {
          width: ${size}px;
          height: ${size}px;
          fill: currentColor;
        }
      </style>
      <svg viewBox="0 0 24 24">
        <path d="${path}" />
      </svg>
    `;
    }
}

registerComponent('af-icon', AfriIcon);
export default AfriIcon;
