/**
 * AfriCode Grid Layout
 * A responsive, zero-config grid system.
 */
import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriGrid extends AfriCodeComponent {
    render() {
        const minWidth = this.getAttribute('min-width') || '300px';
        const gap = this.getAttribute('gap') || '32px';

        this.shadowRoot.innerHTML = html`
            <style>
                :host { display: block; }
                .grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(${minWidth}, 1fr));
                    gap: ${gap};
                }
                @media (max-width: 640px) {
                    .grid { grid-template-columns: 1fr; }
                }
            </style>
            <div class="grid">
                <slot></slot>
            </div>
        `;
    }

    connectedCallback() {
        this.render();
    }
}

registerComponent('af-grid', AfriGrid);
