/**
 * AfriCode Content Section
 * Standardized vertical spacing and containerization.
 */
import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriSection extends AfriCodeComponent {
    render() {
        // 'variant' is styled via :host([variant="..."]) selectors below
        const title = this.getAttribute('title');

        this.shadowRoot.innerHTML = html`
            <style>
                :host { display: block; width: 100%; }
                .section {
                    padding: 100px 5%;
                    max-width: var(--page-max-width, 1280px);
                    margin: 0 auto;
                }
                .section-header {
                    text-align: center;
                    margin-bottom: 60px;
                }
                .section-header h2 {
                    font-size: 3rem;
                    font-family: 'Outfit', sans-serif;
                    margin: 0;
                    color: var(--text-primary);
                }
                
                :host([variant="muted"]) { background: var(--bg-surface, rgba(30, 41, 59, 0.3)); }
                :host([variant="brand"]) { 
                    background: linear-gradient(135deg, var(--bg-base) 0%, var(--bg-surface) 100%);
                    border-top: 1px solid var(--glass-border);
                    border-bottom: 1px solid var(--glass-border);
                }
            </style>
            <section class="section">
                ${title ? html`
                    <div class="section-header">
                        <h2>${title}</h2>
                    </div>
                ` : ''}
                <slot></slot>
            </section>
        `;
    }

    connectedCallback() {
        this.render();
    }
}

registerComponent('af-section', AfriSection);
