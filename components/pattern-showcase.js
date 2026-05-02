/**
 * AfriCode Pattern Showcase Component
 * 
 * Interactive gallery displaying all African cultural patterns
 * with hover effects and pattern information.
 * 
 * @module components/pattern-showcase
 */

import { AfriCodeComponent, registerComponent } from './base.js';
import * as patterns from '../core/patterns.js';

export class PatternShowcase extends AfriCodeComponent {
  static get observedAttributes() {
    return ['region', 'size'];
  }

  constructor() {
    super();
    this._allPatterns = [
      // East Africa
      { key: 'shuka', name: 'Maasai Shuka', region: 'east', country: 'Tanzania/Kenya', fn: patterns.generateShuka, meaning: 'Bravery, Unity, Identity' },
      { key: 'hadzabe', name: 'Hadzabe', region: 'east', country: 'Tanzania', fn: patterns.generateHadzabe, meaning: 'Ancient traditions, Hunter-gatherer heritage' },
      { key: 'kanga', name: 'Kanga', region: 'east', country: 'Tanzania/Kenya', fn: patterns.generateKangaBorder, meaning: 'Communication, Proverbs, Femininity' },
      { key: 'kitenge', name: 'Kitenge', region: 'east', country: 'East Africa', fn: patterns.generateKitenge, meaning: 'Celebration, African identity' },
      { key: 'tibeb', name: 'Tibeb', region: 'east', country: 'Ethiopia', fn: patterns.generateTibeb, meaning: 'Faith, Tradition, Celebration' },
      // West Africa
      { key: 'kente', name: 'Kente', region: 'west', country: 'Ghana', fn: patterns.generateKente, meaning: 'Royalty, Wisdom, Celebration' },
      { key: 'adinkra', name: 'Adinkra', region: 'west', country: 'Ghana', fn: patterns.generateAdinkra, meaning: 'Philosophy, Proverbs, Wisdom' },
      { key: 'bogolan', name: 'Bogolan', region: 'west', country: 'Mali', fn: patterns.generateBogolan, meaning: 'Earth energy, Protection, Healing' },
      { key: 'asooke', name: 'Aso-Oke', region: 'west', country: 'Nigeria', fn: patterns.generateAsoOke, meaning: 'Prestige, Celebration, Heritage' },
      { key: 'adire', name: 'Adire (Indigo)', region: 'west', country: 'Nigeria', fn: patterns.generateAdire, meaning: 'Creativity, Uniqueness, Depth' },
      { key: 'ankara', name: 'Ankara', region: 'west', country: 'West Africa', fn: patterns.generateAnkara, meaning: 'Boldness, Pan-African pride' },
      // Central Africa
      { key: 'kuba', name: 'Kuba Shoowa', region: 'central', country: 'DRC', fn: patterns.generateKuba, meaning: 'Status, Mathematics, Eternity' },
      { key: 'imigongo', name: 'Imigongo', region: 'central', country: 'Rwanda', fn: patterns.generateImigongo, meaning: 'Resilience, Strength, Artistry' },
      // North Africa
      { key: 'berber', name: 'Berber', region: 'north', country: 'North Africa', fn: patterns.generateBerber, meaning: 'Protection, Nature, Identity' },
      // Southern Africa
      { key: 'ndebele', name: 'Ndebele', region: 'south', country: 'South Africa', fn: patterns.generateNdebele, meaning: 'Artistry, Marriage, Status' },
      { key: 'zulu', name: 'Zulu Beadwork', region: 'south', country: 'South Africa', fn: patterns.generateZulu, meaning: 'Love letters, Community' },
      { key: 'swazi', name: 'Swazi', region: 'south', country: 'Eswatini', fn: patterns.generateSwazi, meaning: 'Monarchy, Warriors, Pride' },
      { key: 'xhosa', name: 'Xhosa', region: 'south', country: 'South Africa', fn: patterns.generateXhosa, meaning: 'Dignity, Coming of age' }
    ];
    this.render();
  }

  connectedCallback() {
    this._setupHovers();
  }

  _setupHovers() {
    this.shadowRoot.querySelectorAll('.pattern-item').forEach(item => {
      item.addEventListener('click', () => {
        const key = item.dataset.key;
        const pattern = this._allPatterns.find(p => p.key === key);
        if (pattern) {
          this.emit('af-pattern-select', { pattern });
        }
      });
    });
  }

  attributeChangedCallback() {
    this.render();
    this._setupHovers();
  }

  render() {
    const regionFilter = this.getAttribute('region') || 'all';
    const size = this.getAttribute('size') || 'md';

    const filtered = regionFilter === 'all'
      ? this._allPatterns
      : this._allPatterns.filter(p => p.region === regionFilter);

    const sizes = { sm: 80, md: 120, lg: 160 };
    const itemSize = sizes[size] || sizes.md;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .showcase-container {
          padding: 10px;
        }

        .region-tabs {
          display: flex;
          gap: 8px;
          margin-block-end: 20px;
          flex-wrap: wrap;
        }

        .region-tab {
          padding: 8px 16px;
          border: none;
          border-radius: 20px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          background: #e9ecef;
          color: #495057;
          transition: all 200ms ease;
        }

        .region-tab:hover {
          background: #dee2e6;
        }

        .region-tab.active {
          background: linear-gradient(135deg, #1EB53A 0%, #00A3DD 100%);
          color: white;
        }

        .pattern-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(${itemSize + 40}px, 1fr));
          gap: 16px;
        }

        .pattern-item {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          cursor: pointer;
          transition: all 300ms ease;
        }

        .pattern-item:hover {
          transform: scale(1.05);
          box-shadow: 0 8px 25px rgba(0,0,0,0.2);
        }

        .pattern-preview {
          inline-size: 100%;
          block-size: ${itemSize}px;
          background-repeat: repeat;
          transition: background-position 10s linear;
        }

        .pattern-item:hover .pattern-preview {
          background-position: 50px 50px;
        }

        .pattern-info {
          padding: 12px;
        }

        .pattern-name {
          font-weight: 600;
          font-size: 14px;
          margin-block-end: 4px;
          color: #333;
        }

        .pattern-country {
          font-size: 11px;
          color: #888;
          margin-block-end: 6px;
        }

        .pattern-meaning {
          font-size: 11px;
          color: #666;
          font-style: italic;
          line-height: 1.4;
          margin-block-end: 6px;
        }

        .region-label {
          font-size: 12px;
          padding: 3px 8px;
          border-radius: 10px;
          display: inline-block;
          margin-block-end: 6px;
        }

        .region-east { background: #d4edda; color: #155724; }
        .region-west { background: #fff3cd; color: #856404; }
        .region-central { background: #e2e3ff; color: #3e2723; }
        .region-south { background: #d1ecf1; color: #0c5460; }
      </style>

      <div class="showcase-container">
        <div class="region-tabs">
          <button class="region-tab ${regionFilter === 'all' ? 'active' : ''}" data-region="all">All Regions</button>
          <button class="region-tab ${regionFilter === 'east' ? 'active' : ''}" data-region="east">East Africa</button>
          <button class="region-tab ${regionFilter === 'west' ? 'active' : ''}" data-region="west">West Africa</button>
          <button class="region-tab ${regionFilter === 'central' ? 'active' : ''}" data-region="central">Central Africa</button>
          <button class="region-tab ${regionFilter === 'south' ? 'active' : ''}" data-region="south">Southern Africa</button>
        </div>

        <div class="pattern-grid">
          ${filtered.map(p => `
            <div class="pattern-item" data-key="${p.key}">
              <div class="pattern-preview" style="background-image: url('${p.fn()}')"></div>
              <div class="pattern-info">
                <span class="region-label region-${p.region}">${p.region.charAt(0).toUpperCase() + p.region.slice(1)}</span>
                <div class="pattern-name">${p.name}</div>
                <div class="pattern-country">${p.country}</div>
                <div class="pattern-meaning">${p.meaning}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Region filter tabs
    this.shadowRoot.querySelectorAll('.region-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.setAttribute('region', tab.dataset.region);
      });
    });
  }
}

registerComponent('af-pattern-showcase', PatternShowcase);
export default PatternShowcase;
