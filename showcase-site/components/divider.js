/**
 * AfriCode Section Divider Component
 * 
 * Patterned SVG dividers for separating content sections using African motifs.
 * Supports patterns: zigzag, waves, diamonds, triangles.
 * 
 * @module components/divider
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriDivider extends AfriCodeComponent {
    static get observedAttributes() {
        return ['pattern', 'height', 'color', 'flip'];
    }

    constructor() {
        super();
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    _getPatternPath(pattern, width, height) {
        const p = pattern || 'zigzag';

        switch (p) {
            case 'zigzag':
                // Continuous zigzag
                return `M0,${height} L${width / 4},0 L${width / 2},${height} L${width * 0.75},0 L${width},${height} V${height + 10} H0 Z`;
            case 'waves':
                // Smooth sine wave
                return `M0,${height / 2} Q${width / 4},0 ${width / 2},${height / 2} T${width},${height / 2} V${height} H0 Z`;
            case 'triangles':
                // Repeating triangles
                return `M0,${height} L${width / 8},0 L${width / 4},${height} L${width * 0.375},0 L${width / 2},${height} 
                L${width * 0.625},0 L${width * 0.75},${height} L${width * 0.875},0 L${width},${height} V${height + 10} H0 Z`;
            case 'diamonds':
                // Row of diamonds on bottom
                return `M0,0 H${width} V${height / 2} 
                L${width * 0.9},${height} L${width * 0.8},${height / 2} 
                L${width * 0.7},${height} L${width * 0.6},${height / 2} 
                L${width * 0.5},${height} L${width * 0.4},${height / 2} 
                L${width * 0.3},${height} L${width * 0.2},${height / 2} 
                L${width * 0.1},${height} L0,${height / 2} Z`;
            default:
                return `M0,0 H${width} V${height} H0 Z`; // Rectangle fallback
        }
    }

    render() {
        const pattern = this.getAttribute('pattern') || 'zigzag';
        const height = this.getAttribute('height') || '50';
        const color = this.getAttribute('color') || 'currentColor';
        const flip = this.hasAttribute('flip');

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          line-height: 0;
          width: 100%;
          overflow: hidden;
          color: ${color};
        }
        svg {
          display: block;
          width: 100%;
          height: ${height}px;
          ${flip ? 'transform: rotate(180deg);' : ''}
        }
      </style>
      <svg viewBox="0 0 100 ${height}" preserveAspectRatio="none">
        <path d="${this._getPatternPath(pattern, 100, parseInt(height))}" fill="currentColor" />
      </svg>
    `;
    }
}

registerComponent('af-divider', AfriDivider);
export default AfriDivider;
