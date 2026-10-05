/**
 * Demo Dashboard — Topbar
 */
import state from '../state/store.js';

export class AppTopbar extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.unsubscribe = state.subscribe('currentPage', () => this.render());
        this.render();
    }

    disconnectedCallback() {
        if (this.unsubscribe) {this.unsubscribe();}
    }

    // Capitalize first letter
    getTitle() {
        if (state.currentPage === 'dashboard') {return 'Overview';}
        return state.currentPage.charAt(0).toUpperCase() + state.currentPage.slice(1);
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                header {
                    height: 64px;
                    background: var(--af-surface, #1A1D27);
                    border-bottom: 1px solid var(--af-border, rgba(255,255,255,0.08));
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 32px;
                }
                .title { font-weight: 600; font-size: 16px; color: var(--af-text, #fff); }
                .user { font-size: 13px; color: var(--af-text-muted, #8B8D97); }
            </style>
            
            <header>
                <div class="title">${this.getTitle()}</div>
                <div class="user">admin@africode.io</div>
            </header>
        `;
    }
}
customElements.define('app-topbar', AppTopbar);
