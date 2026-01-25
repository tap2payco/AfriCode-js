/**
 * AfriCode Progress Bar Component
 * 
 * Progress indicators for loading, completion, and metrics.
 * Suitable for: File uploads, Course progress, Health goals, Downloads
 * 
 * @module components/progress
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriProgress extends AfriCodeComponent {
    static get observedAttributes() {
        return ['value', 'max', 'theme', 'size', 'label', 'animated'];
    }

    constructor() {
        super();
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const value = parseFloat(this.getAttribute('value')) || 0;
        const max = parseFloat(this.getAttribute('max')) || 100;
        const theme = this.getAttribute('theme') || 'tanzania';
        const size = this.getAttribute('size') || 'md';
        const label = this.getAttribute('label');
        const animated = this.hasAttribute('animated');

        const percentage = Math.min(100, Math.max(0, (value / max) * 100));

        const themes = {
            tanzania: { bar: '#1EB53A', track: '#e9ecef' },
            maasai: { bar: '#FF0000', track: '#e9ecef' },
            ndebele: { bar: '#4169E1', track: '#e9ecef' },
            gold: { bar: '#FCD116', track: '#e9ecef' },
            gradient: { bar: 'linear-gradient(90deg, #1EB53A 0%, #FCD116 50%, #00A3DD 100%)', track: '#e9ecef' }
        };
        const t = themes[theme] || themes.tanzania;

        const sizes = {
            sm: '6px',
            md: '10px',
            lg: '16px'
        };
        const height = sizes[size] || sizes.md;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .progress-container {
          width: 100%;
        }

        .progress-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
          font-size: 13px;
        }

        .progress-label {
          color: #333;
          font-weight: 500;
        }

        .progress-value {
          color: #666;
        }

        .progress-track {
          width: 100%;
          height: ${height};
          background: ${t.track};
          border-radius: 100px;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          width: ${percentage}%;
          background: ${t.bar};
          border-radius: 100px;
          transition: width 500ms ease-out;
          ${animated ? `
            background-size: 30px 30px;
            background-image: linear-gradient(
              135deg,
              rgba(255,255,255,0.2) 25%,
              transparent 25%,
              transparent 50%,
              rgba(255,255,255,0.2) 50%,
              rgba(255,255,255,0.2) 75%,
              transparent 75%,
              transparent
            );
            animation: stripes 1s linear infinite;
          ` : ''}
        }

        @keyframes stripes {
          0% { background-position: 0 0; }
          100% { background-position: 30px 0; }
        }
      </style>

      <div class="progress-container">
        ${label || true ? `
          <div class="progress-header">
            <span class="progress-label">${label || ''}</span>
            <span class="progress-value">${percentage.toFixed(0)}%</span>
          </div>
        ` : ''}
        <div class="progress-track">
          <div class="progress-bar" role="progressbar" 
               aria-valuenow="${value}" 
               aria-valuemin="0" 
               aria-valuemax="${max}"></div>
        </div>
      </div>
    `;
    }
}

registerComponent('af-progress', AfriProgress);
export default AfriProgress;
