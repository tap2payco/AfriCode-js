/**
 * AfriCode Kanga Card Component
 * 
 * A card component inspired by the traditional East African Kanga textile.
 * Structure follows the authentic Kanga layout:
 * - pindo: decorative border frame
 * - mji: central content area
 * - jina: Swahili proverb inscription slot
 * 
 * @module components/kanga-card
 */

import { AfriCodeComponent, registerComponent } from './base.js';
import { generateKangaBorder, generateShuka } from '../core/patterns.js';

export class KangaCard extends AfriCodeComponent {
    static get observedAttributes() {
        return ['theme', 'proverb', 'proverb-translation'];
    }

    constructor() {
        super();
        this.render();
    }

    connectedCallback() {
        this.loadStyles();
        this.applyTheme();
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) {
            if (name === 'theme') {
                this.applyTheme();
            } else {
                this.render();
            }
        }
    }

    /**
     * Get theme colors based on attribute
     */
    getThemeColors() {
        const theme = this.getAttribute('theme') || 'tanzania';

        const themes = {
            tanzania: {
                primary: '#1EB53A',
                accent: '#FCD116',
                border: '#00A3DD',
                text: '#000000'
            },
            maasai: {
                primary: '#8B0000',
                accent: '#FF0000',
                border: '#000000',
                text: '#FFFFFF'
            },
            ndebele: {
                primary: '#4169E1',
                accent: '#FFD700',
                border: '#FF69B4',
                text: '#000000'
            }
        };

        return themes[theme] || themes.tanzania;
    }

    /**
     * Apply theme-specific patterns and colors
     */
    applyTheme() {
        const colors = this.getThemeColors();
        const pindo = this.shadowRoot.querySelector('.pindo');

        if (pindo) {
            const pattern = generateKangaBorder({
                primaryColor: colors.primary,
                accentColor: colors.accent
            });
            pindo.style.backgroundImage = `url("${pattern}")`;
            pindo.style.backgroundRepeat = 'repeat';
        }
    }

    render() {
        const proverb = this.getAttribute('proverb') || '';
        const translation = this.getAttribute('proverb-translation') || '';
        const colors = this.getThemeColors();

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .kanga-card {
          border-radius: var(--radius-lg, 8px);
          overflow: hidden;
          box-shadow: var(--shadow-lg, 0 5px 21px rgba(0, 0, 0, 0.2));
          transition: transform var(--transition-base, 250ms ease-out),
                      box-shadow var(--transition-base, 250ms ease-out);
        }

        .kanga-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 34px rgba(0, 0, 0, 0.25);
        }

        /* Pindo - Decorative Border */
        .pindo {
          padding: var(--space-13, 13px);
          background-color: ${colors.primary};
        }

        /* Mji - Central Content Area */
        .mji {
          background: linear-gradient(135deg, #FFFFFF 0%, #F5F5F5 100%);
          padding: var(--space-21, 21px);
          min-height: 120px;
        }

        /* Jina - Proverb Inscription */
        .jina {
          background-color: ${colors.border};
          color: ${colors.text};
          padding: var(--space-8, 8px) var(--space-13, 13px);
          text-align: center;
          font-style: italic;
        }

        .jina .swahili {
          font-weight: 600;
          font-size: 1rem;
          margin-bottom: var(--space-3, 3px);
        }

        .jina .translation {
          font-size: 0.85rem;
          opacity: 0.9;
        }

        .jina:empty {
          display: none;
        }

        /* Content slot styles */
        ::slotted(*) {
          margin: 0;
        }

        ::slotted(h1), ::slotted(h2), ::slotted(h3) {
          color: ${colors.primary};
          margin-bottom: var(--space-8, 8px);
        }
      </style>

      <article class="kanga-card">
        <div class="pindo">
          <div class="mji">
            <slot></slot>
          </div>
        </div>
        
        ${proverb ? `
          <div class="jina">
            <p class="swahili">${proverb}</p>
            ${translation ? `<p class="translation">${translation}</p>` : ''}
          </div>
        ` : '<div class="jina"><slot name="proverb"></slot></div>'}
      </article>
    `;

        // Re-apply theme after render
        this.applyTheme();
    }
}

// Register the component
registerComponent('af-kanga-card', KangaCard);

export default KangaCard;
