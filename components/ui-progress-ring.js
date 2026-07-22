/**
 * AfriCode UI Progress Ring
 *
 * Circular progress indicator that pairs well with dashboard metrics.
 * @module components/ui-progress-ring
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUIProgressRing extends AfriCodeComponent {
  static get observedAttributes() {
    return ['value', 'size', 'stroke', 'label'];
  }

  constructor() {
    super();
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const value = Number(this.getAttribute('value') || 0);
    const size = Number(this.getAttribute('size') || 96);
    const stroke = Number(this.getAttribute('stroke') || 10);
    const label = this.getAttribute('label') || '';
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashoffset = circumference - (value / 100) * circumference;

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: inline-flex; align-items: center; justify-content: center; }
        .ring { position: relative; width: ${size}px; height: ${size}px; }
        svg { transform: rotate(-90deg); width: 100%; height: 100%; }
        circle { fill: none; stroke-width: ${stroke}; stroke-linecap: round; }
        .bg { stroke: rgba(15, 23, 42, 0.12); }
        .progress { stroke: #2563eb; stroke-dasharray: ${circumference}; stroke-dashoffset: ${dashoffset}; transition: stroke-dashoffset 0.35s ease; }
        .label { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #111827; font-family: 'Inter', sans-serif; }
        .value { font-size: 1rem; font-weight: 700; }
        .subtitle { font-size: 0.75rem; color: #6b7280; }
      </style>
      <div class="ring" role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100">
        <svg viewBox="0 0 ${size} ${size}">
          <circle class="bg" cx="${size/2}" cy="${size/2}" r="${radius}" />
          <circle class="progress" cx="${size/2}" cy="${size/2}" r="${radius}" />
        </svg>
        <div class="label">
          <div class="value">${value}%</div>
          ${label ? html`<div class="subtitle">${label}</div>` : ''}
        </div>
      </div>
    `;
  }
}

registerComponent('af-ui-progress-ring', AfriUIProgressRing);
export default AfriUIProgressRing;
