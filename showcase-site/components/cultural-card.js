/**
 * AfriCode Cultural Card Component
 * 
 * Interactive card showcasing African cultural patterns
 * with region selection and animated pattern backgrounds.
 * 
 * @module components/cultural-card
 */

import { AfriCodeComponent, registerComponent } from './base.js';
import { patterns, store, subscribe } from 'africode';

export class CulturalCard extends AfriCodeComponent {
  static get observedAttributes() {
    return ['culture', 'interactive'];
  }

  constructor() {
    super();
    this._cultures = {
      // East Africa
      maasai: { name: 'Maasai', region: 'Tanzania/Kenya', pattern: 'generateShuka', colors: { primary: '#FF0000', accent: '#000000' } },
      hadzabe: { name: 'Hadzabe', region: 'Tanzania', pattern: 'generateHadzabe', colors: { primary: '#8B4513', accent: '#CD853F' } },
      swahili: { name: 'Swahili', region: 'East Africa', pattern: 'generateKangaBorder', colors: { primary: '#1EB53A', accent: '#FCD116' } },
      kitenge: { name: 'Kitenge', region: 'East Africa', pattern: 'generateKitenge', colors: { primary: '#00A3DD', accent: '#1EB53A' } },
      tibeb: { name: 'Tibeb', region: 'Ethiopia', pattern: 'generateTibeb', colors: { primary: '#009E60', accent: '#FCDD09' } },
      // West Africa
      ashanti: { name: 'Ashanti/Akan', region: 'Ghana', pattern: 'generateKente', colors: { primary: '#FFD700', accent: '#228B22' } },
      adinkra: { name: 'Adinkra', region: 'Ghana', pattern: 'generateAdinkra', colors: { primary: '#000000', accent: '#CD853F' } },
      bogolan: { name: 'Bogolan', region: 'Mali', pattern: 'generateBogolan', colors: { primary: '#3E2723', accent: '#D7CCC8' } },
      yoruba: { name: 'Yoruba', region: 'Nigeria', pattern: 'generateAsoOke', colors: { primary: '#4B0082', accent: '#FFD700' } },
      ankara: { name: 'Ankara', region: 'West Africa', pattern: 'generateAnkara', colors: { primary: '#FF6B00', accent: '#00A86B' } },
      // Central Africa
      kuba: { name: 'Kuba Shoowa', region: 'DRC', pattern: 'generateKuba', colors: { primary: '#D2B48C', accent: '#3E2723' } },
      imigongo: { name: 'Imigongo', region: 'Rwanda', pattern: 'generateImigongo', colors: { primary: '#000000', accent: '#B22222' } },
      // Southern Africa
      ndebele: { name: 'Ndebele', region: 'South Africa', pattern: 'generateNdebele', colors: { primary: '#4169E1', accent: '#FFD700' } },
      zulu: { name: 'Zulu', region: 'South Africa', pattern: 'generateZulu', colors: { primary: '#FF0000', accent: '#000000' } },
      swazi: { name: 'Swazi', region: 'Eswatini', pattern: 'generateSwazi', colors: { primary: '#3E5EB9', accent: '#FECD00' } },
      xhosa: { name: 'Xhosa', region: 'South Africa', pattern: 'generateXhosa', colors: { primary: '#00A86B', accent: '#1a1a2e' } }
    };
    this.render();
  }

  connectedCallback() {
    this._setupInteraction();
  }

  _setupInteraction() {
    if (!this.hasAttribute('interactive')) {return;}

    const selector = this.shadowRoot.querySelector('.culture-selector');
    selector?.addEventListener('change', (e) => {
      this.setAttribute('culture', e.target.value);
      this.emit('af-culture-change', { culture: e.target.value });
    });
  }

  attributeChangedCallback() {
    this.render();
    this._setupInteraction();
  }

  render() {
    const cultureKey = this.getAttribute('culture') || 'maasai';
    const interactive = this.hasAttribute('interactive');
    const culture = this._cultures[cultureKey] || this._cultures.maasai;

    // Generate pattern
    const patternFn = patterns[culture.pattern];
    const patternUrl = patternFn ? patternFn() : '';

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .cultural-card {
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          transition: transform 300ms ease, box-shadow 300ms ease;
        }

        .cultural-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.2);
        }

        .pattern-header {
          height: 120px;
          background-image: url("${patternUrl}");
          background-repeat: repeat;
          position: relative;
          animation: patternShift 20s linear infinite;
        }

        @keyframes patternShift {
          0% { background-position: 0 0; }
          100% { background-position: 100px 100px; }
        }

        .pattern-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(transparent 0%, rgba(0,0,0,0.3) 100%);
        }

        .culture-badge {
          position: absolute;
          bottom: 10px;
          left: 10px;
          background: ${culture.colors.primary};
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-shadow: 0 1px 2px rgba(0,0,0,0.3);
        }

        .region-badge {
          position: absolute;
          bottom: 10px;
          right: 10px;
          background: rgba(255,255,255,0.9);
          color: #333;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
        }

        .card-body {
          background: white;
          padding: 20px;
        }

        .card-title {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .card-title h3 {
          margin: 0;
          font-size: 18px;
          color: ${culture.colors.primary};
        }

        .culture-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-image: url("${patternUrl}");
          background-size: cover;
          border: 2px solid ${culture.colors.accent};
        }

        .card-content {
          color: #555;
          line-height: 1.6;
        }

        .culture-selector {
          width: 100%;
          padding: 10px;
          margin-top: 15px;
          border: 2px solid ${culture.colors.primary};
          border-radius: 6px;
          font-family: inherit;
          font-size: 14px;
          cursor: pointer;
          background: white;
        }

        .culture-selector:focus {
          outline: none;
          box-shadow: 0 0 0 3px ${culture.colors.primary}30;
        }

        select option {
          padding: 8px;
        }

        optgroup {
          font-weight: 600;
          color: #333;
        }
      </style>

      <article class="cultural-card">
        <div class="pattern-header">
          <div class="pattern-overlay"></div>
          <span class="culture-badge">${culture.name}</span>
          <span class="region-badge">📍 ${culture.region}</span>
        </div>
        <div class="card-body">
          <div class="card-title">
            <div class="culture-icon"></div>
            <h3>${culture.name} Pattern</h3>
          </div>
          <div class="card-content">
            <slot></slot>
          </div>
          ${interactive ? `
            <select class="culture-selector">
              <optgroup label="🌍 East Africa">
                <option value="maasai" ${cultureKey === 'maasai' ? 'selected' : ''}>Maasai (Tanzania/Kenya)</option>
                <option value="hadzabe" ${cultureKey === 'hadzabe' ? 'selected' : ''}>Hadzabe (Tanzania)</option>
                <option value="swahili" ${cultureKey === 'swahili' ? 'selected' : ''}>Swahili Kanga</option>
                <option value="kitenge" ${cultureKey === 'kitenge' ? 'selected' : ''}>Kitenge</option>
                <option value="tibeb" ${cultureKey === 'tibeb' ? 'selected' : ''}>Ethiopian Tibeb</option>
              </optgroup>
              <optgroup label="🌍 West Africa">
                <option value="ashanti" ${cultureKey === 'ashanti' ? 'selected' : ''}>Ashanti Kente (Ghana)</option>
                <option value="adinkra" ${cultureKey === 'adinkra' ? 'selected' : ''}>Adinkra (Ghana)</option>
                <option value="bogolan" ${cultureKey === 'bogolan' ? 'selected' : ''}>Mali Bogolan (Mud Cloth)</option>
                <option value="yoruba" ${cultureKey === 'yoruba' ? 'selected' : ''}>Yoruba Aso-Oke (Nigeria)</option>
                <option value="ankara" ${cultureKey === 'ankara' ? 'selected' : ''}>Ankara Wax Print</option>
              </optgroup>
              <optgroup label="🌍 Central Africa">
                <option value="kuba" ${cultureKey === 'kuba' ? 'selected' : ''}>Kuba Shoowa (DRC)</option>
                <option value="imigongo" ${cultureKey === 'imigongo' ? 'selected' : ''}>Imigongo (Rwanda)</option>
              </optgroup>
              <optgroup label="🌍 Southern Africa">
                <option value="ndebele" ${cultureKey === 'ndebele' ? 'selected' : ''}>Ndebele (South Africa)</option>
                <option value="zulu" ${cultureKey === 'zulu' ? 'selected' : ''}>Zulu (South Africa)</option>
                <option value="swazi" ${cultureKey === 'swazi' ? 'selected' : ''}>Swazi (Eswatini)</option>
                <option value="xhosa" ${cultureKey === 'xhosa' ? 'selected' : ''}>Xhosa (South Africa)</option>
              </optgroup>
            </select>
          ` : ''}
        </div>
      </article>
    `;
  }
}

registerComponent('af-cultural-card', CulturalCard);
export default CulturalCard;
