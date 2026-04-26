/**
 * AfriCode Grid Layout — <af-grid>
 *
 * A fully-featured, reactive responsive grid system.
 *
 * Attributes:
 *   min-width    — Minimum column width before wrapping (default: 280px)
 *   gap          — Grid gap spacing (default: 24px)
 *   columns      — Fixed column count (overrides auto-fit / min-width)
 *   rows         — Fixed row count for explicit grid
 *   layout       — Preset layouts: 'auto' | 'masonry' | 'sidebar' | 'holy-grail' | 'bento'
 *   align        — Align items: 'start' | 'center' | 'end' | 'stretch' (default: stretch)
 *   justify      — Justify items: 'start' | 'center' | 'end' | 'stretch' (default: stretch)
 *   dense        — Enable grid-auto-flow: dense (boolean attribute)
 *   sidebar-side — 'left' | 'right' for sidebar layout (default: left)
 *   sidebar-width — Width of the sidebar column (default: 280px)
 *
 * Events:
 *   af-grid-resize — Fired when grid reflows due to container resize
 *
 * Examples:
 *   <af-grid min-width="300px" gap="32px">...</af-grid>
 *   <af-grid columns="3" gap="16px">...</af-grid>
 *   <af-grid layout="sidebar" sidebar-width="240px">...</af-grid>
 *   <af-grid layout="bento" gap="16px">...</af-grid>
 */
import { AfriCodeComponent, registerComponent, html } from './base.js';

// Preset layout generators
function getLayoutTemplate(layout, attrs) {
  const {
    sidebarSide = 'left',
    sidebarWidth = '280px',
    minWidth = '280px',
    gap = '24px',
    columns,
    rows,
    align = 'stretch',
    justify = 'stretch',
    dense = false,
  } = attrs;

  const denseVal = dense ? 'dense' : '';
  const base = `
        align-items: ${align};
        justify-items: ${justify};
        gap: ${gap};
    `;

  switch (layout) {
    case 'sidebar':
      return sidebarSide === 'right'
        ? `display: grid; grid-template-columns: 1fr ${sidebarWidth}; ${base}`
        : `display: grid; grid-template-columns: ${sidebarWidth} 1fr; ${base}`;

    case 'holy-grail':
      return `
                display: grid;
                grid-template-columns: ${sidebarWidth} 1fr ${sidebarWidth};
                grid-template-rows: auto 1fr auto;
                ${base}
            `;

    case 'bento':
      // Bento grid: 12-column base, children use grid-column/row spans
      return `
                display: grid;
                grid-template-columns: repeat(12, 1fr);
                grid-auto-rows: minmax(120px, auto);
                grid-auto-flow: row ${denseVal};
                ${base}
            `;

    case 'masonry':
      // CSS-native masonry (progressive enhancement)
      return `
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(${minWidth}, 1fr));
                grid-template-rows: masonry;
                grid-auto-flow: row ${denseVal};
                ${base}
            `;

    case 'auto':
    default: {
      const colValue = columns
        ? `repeat(${columns}, 1fr)`
        : `repeat(auto-fit, minmax(${minWidth}, 1fr))`;
      const rowValue = rows ? `repeat(${rows}, 1fr)` : 'auto';
      return `
                display: grid;
                grid-template-columns: ${colValue};
                ${rows ? `grid-template-rows: ${rowValue};` : ''}
                grid-auto-flow: row ${denseVal};
                ${base}
            `;
    }
  }
}

export class AfriGrid extends AfriCodeComponent {
  static get observedAttributes() {
    return [
      'min-width',
      'gap',
      'columns',
      'rows',
      'layout',
      'align',
      'justify',
      'dense',
      'sidebar-side',
      'sidebar-width',
    ];
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this.render();
    }
  }

  _getAttrs() {
    return {
      minWidth: this.getAttribute('min-width') || '280px',
      gap: this.getAttribute('gap') || '24px',
      columns: this.getAttribute('columns') || null,
      rows: this.getAttribute('rows') || null,
      layout: this.getAttribute('layout') || 'auto',
      align: this.getAttribute('align') || 'stretch',
      justify: this.getAttribute('justify') || 'stretch',
      dense: this.hasAttribute('dense'),
      sidebarSide: this.getAttribute('sidebar-side') || 'left',
      sidebarWidth: this.getAttribute('sidebar-width') || '280px',
    };
  }

  _buildResponsiveBreakpoints(attrs) {
    // Only apply responsive fallback to auto/masonry layouts
    if (attrs.layout !== 'auto' && attrs.layout !== 'masonry') {
      return '';
    }

    return `
            @media (max-width: 768px) {
                .grid {
                    grid-template-columns: repeat(auto-fit, minmax(min(${attrs.minWidth}, 100%), 1fr));
                }
            }
            @media (max-width: 480px) {
                .grid {
                    grid-template-columns: 1fr;
                }
            }
        `;
  }

  _buildSidebarResponsive(attrs) {
    if (attrs.layout !== 'sidebar' && attrs.layout !== 'holy-grail') {
      return '';
    }
    return `
            @media (max-width: 768px) {
                .grid {
                    grid-template-columns: 1fr;
                }
            }
        `;
  }

  render() {
    const attrs = this._getAttrs();
    const gridStyles = getLayoutTemplate(attrs.layout, attrs);
    const responsiveStyles =
      this._buildResponsiveBreakpoints(attrs) + this._buildSidebarResponsive(attrs);

    this.shadowRoot.innerHTML = html`
      <style>
        :host {
            display: block;
            width: 100%;
            box-sizing: border-box;
        }

        .grid {
            ${gridStyles}
            width: 100%;
            box-sizing: border-box;
        }

        /* Slotted children base styles */
        ::slotted(*) {
            min-width: 0; /* Prevent overflow in grid context */
        }

        ${responsiveStyles}
      </style>

      <div
        class="grid"
        role="list"
        part="grid"
        aria-label="${this.getAttribute('aria-label') || 'Grid layout'}"
      >
        <slot></slot>
      </div>
    `;
  }

  connectedCallback() {
    this.render();
    this._setupResizeObserver();
  }

  disconnectedCallback() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
  }

  _setupResizeObserver() {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    let lastWidth = this.offsetWidth;
    this._resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = entry.contentRect.width;
        if (Math.abs(newWidth - lastWidth) > 10) {
          lastWidth = newWidth;
          this.emit('af-grid-resize', {
            width: newWidth,
            height: entry.contentRect.height,
            layout: this.getAttribute('layout') || 'auto',
          });
        }
      }
    });

    this._resizeObserver.observe(this);
  }

  /**
   * Public API: programmatically update grid layout
   * @param {string} layout - New layout preset
   */
  setLayout(layout) {
    this.setAttribute('layout', layout);
  }

  /**
   * Public API: programmatically set column count
   * @param {number} count - Number of columns
   */
  setColumns(count) {
    this.setAttribute('columns', String(count));
  }

  /**
   * Public API: toggle dense packing
   * @param {boolean} enabled
   */
  setDense(enabled) {
    if (enabled) {
      this.setAttribute('dense', '');
    } else {
      this.removeAttribute('dense');
    }
  }
}

registerComponent('af-grid', AfriGrid);
