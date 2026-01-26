import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriIcon extends AfriCodeComponent {
  static get observedAttributes() { return ['name', 'size']; }

  connectedCallback() {
    this.render();
  }

  render() {
    const name = this.getAttribute('name') || 'circle';
    const size = this.getAttribute('size') || '24';

    // Simple SVG library (expand as needed)
    const icons = {
      'check': '<path d="M20 6L9 17l-5-5" />',
      'x': '<path d="M18 6L6 18M6 6l12 12" />',
      'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7" />',
      'menu': '<path d="M3 12h18M3 6h18M3 18h18" />',
      'search': '<circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />'
    };

    const path = icons[name] || '';

    this.shadowRoot.innerHTML = `
            <style>
                :host { display: inline-flex; vertical-align: middle; }
                svg { width: ${size}px; height: ${size}px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
            </style>
            <svg viewBox="0 0 24 24">${path}</svg>
        `;
  }
}

registerComponent('af-icon', AfriIcon);
export default AfriIcon;
