/**
 * AfriCode Skeleton Component
 * 
 * Loading placeholder with shimmer animation.
 * 
 * @module components/skeleton
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriSkeleton extends AfriCodeComponent {
    static get observedAttributes() {
        return ['variant', 'width', 'height', 'lines'];
    }

    constructor() {
        super();
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const variant = this.getAttribute('variant') || 'text';
        const width = this.getAttribute('width') || '100%';
        const height = this.getAttribute('height') || 'auto';
        const lines = parseInt(this.getAttribute('lines')) || 1;

        const variants = {
            text: { height: '16px', borderRadius: '4px' },
            title: { height: '28px', borderRadius: '4px' },
            avatar: { width: '48px', height: '48px', borderRadius: '50%' },
            card: { height: '200px', borderRadius: '12px' },
            button: { height: '40px', borderRadius: '6px', width: '120px' }
        };

        const v = variants[variant] || variants.text;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
        }

        .skeleton {
          background: linear-gradient(
            90deg,
            #1e1e1e 0%,
            #2a2a2a 50%,
            #1e1e1e 100%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: ${v.borderRadius};
        }

        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .skeleton-line {
          width: ${variant === 'text' ? width : v.width || width};
          height: ${v.height};
          margin-bottom: 8px;
        }

        .skeleton-line:last-child {
          margin-bottom: 0;
          width: ${variant === 'text' ? '70%' : '100%'};
        }
      </style>

      ${variant === 'text' || variant === 'title'
                ? Array(lines).fill(0).map(() => `<div class="skeleton skeleton-line"></div>`).join('')
                : `<div class="skeleton" style="width: ${v.width || width}; height: ${v.height || height};"></div>`
            }
    `;
    }
}

registerComponent('af-skeleton', AfriSkeleton);
export default AfriSkeleton;
