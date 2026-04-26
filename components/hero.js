import { AfriCodeComponent, registerComponent } from './base.js';
import { html } from '../core/html.js';
import { store } from '../core/store.js';
import { subscribe } from '../core/state.js';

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
        const pattern = this.getAttribute('pattern') || '';
        const variant = this.getAttribute('variant') || 'default';

        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    padding: 120px 5%;
                    min-height: 60vh;
                    background: var(--bg-base, #020617);
                    color: var(--text-main, white);
                    position: relative;
                    overflow: hidden;
                }

                .content {
                    position: relative;
                    z-index: 10;
                    max-width: 900px;
                    opacity: 0;
                    transform: translateY(20px);
                    animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }

                @keyframes fadeInUp {
                    to { opacity: 1; transform: translateY(0); }
                }

                h1 {
                    font-family: 'Outfit', 'Space Grotesk', sans-serif;
                    font-size: clamp(3rem, 8vw, 5rem);
                    font-weight: 900;
                    line-height: 1.1;
                    margin-bottom: 24px;
                    letter-spacing: -0.04em;
                    background: linear-gradient(135deg, var(--text-main, #fff) 30%, var(--text-muted, rgba(255,255,255,0.5)) 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                p {
                    font-family: 'Inter', sans-serif;
                    font-size: clamp(1.1rem, 2vw, 1.5rem);
                    color: var(--text-secondary, #94a3b8);
                    line-height: 1.5;
                    margin-bottom: 40px;
                    max-width: 700px;
                    margin-left: auto;
                    margin-right: auto;
                }

                /* Visual Accents */
                .aura {
                    position: absolute;
                    inset: 0;
                    background: radial-gradient(circle at 50% -20%, rgba(30,181,58,0.15), transparent 70%);
                    z-index: 1;
                }

                .mesh {
                    position: absolute;
                    inset: 0;
                    background-image: radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px);
                    background-size: 40px 40px;
                    z-index: 2;
                }

                ${pattern ? `
                .pattern-bg {
                    position: absolute;
                    inset: 0;
                    background-image: url('${pattern}');
                    background-size: cover;
                    background-position: center;
                    opacity: 0.15;
                    z-index: 1;
                }
                ` : ''}

                ::slotted([slot="actions"]) {
                    display: flex;
                    gap: 16px;
                    justify-content: center;
                    flex-wrap: wrap;
                }
            </style>
            
            <div class="aura"></div>
            <div class="mesh"></div>
            ${pattern ? `<div class="pattern-bg"></div>` : ''}
            
            <div class="content">
                <h1>${title}</h1>
                ${subtitle ? `<p>${subtitle}</p>` : ''}
                <div class="actions">
                    <slot name="actions"></slot>
                </div>
                <slot></slot>
            </div>
        `;
    }
}

registerComponent('af-hero', AfriHero);
export default AfriHero;
