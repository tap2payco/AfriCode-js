/**
 * AfriHero Component
 * 
 * High-impact hero section with support for patterns and rhythmic layout.
 * 
 * @example
 * <af-hero 
 *   title="AfriCode" 
 *   subtitle="The Rhythmic Web Framework" 
 *   pattern="kente">
 * </af-hero>
 */

import { AfriCodeComponent, registerComponent } from './base.js';
import { store, subscribe, html } from 'africode';

export class AfriHero extends AfriCodeComponent {
    static get observedAttributes() { return ['title', 'subtitle', 'pattern', 'overlay']; }

    connectedCallback() {
        super.connectedCallback();
        this.render();
        this.loadStyles();
    }

    render() {
        const title = this.getAttribute('title') || 'AfriCode';
        const subtitle = this.getAttribute('subtitle') || '';
        const pattern = this.getAttribute('pattern') || 'kente';
        const overlay = this.hasAttribute('overlay');

        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    padding: var(--space-55) var(--space-21);
                    min-height: 400px;
                    background: var(--afri-void);
                    color: white;
                    position: relative;
                    overflow: hidden;
                    border-radius: var(--radius-lg);
                }

                .content {
                    position: relative;
                    z-index: 2;
                    max-width: 800px;
                }

                h1 {
                    font-size: var(--font-size-5xl, 4rem);
                    font-weight: 900;
                    margin-bottom: var(--space-13);
                    letter-spacing: -0.02em;
                    background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                p {
                    font-size: var(--font-size-lg, 1.25rem);
                    color: var(--text-muted, #94a3b8);
                    line-height: 1.6;
                }

                /* Pattern Background */
                .background {
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    opacity: 0.1;
                    z-index: 1;
                    background-size: 100px 100px;
                }

                ${overlay ? `
                :host::after {
                    content: '';
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: radial-gradient(circle at center, transparent 0%, var(--afri-void) 100%);
                    z-index: 1;
                }
                ` : ''}
            </style>
            <div class="background" style="background-image: url('/api/pattern?type=${pattern}')"></div>
            <div class="content">
                <h1>${title}</h1>
                ${subtitle ? `<p>${subtitle}</p>` : ''}
                <slot></slot>
            </div>
        `;
    }
}

registerComponent('af-hero', AfriHero);
export default AfriHero;
