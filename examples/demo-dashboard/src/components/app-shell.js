/**
 * Demo Dashboard — App Shell
 * Renders the main dashboard layout, sidebar, and routing zones.
 */
import state from '../state/store.js';
import './sidebar.js';
import './topbar.js';

export class AppShell extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.unsubscribe = state.subscribe((prop, _val) => {
            if (prop === 'currentPage') {this.render();}
        });
        this.render();
    }

    disconnectedCallback() {
        if (this.unsubscribe) {this.unsubscribe();}
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: flex;
                    height: 100vh;
                    width: 100vw;
                    overflow: hidden;
                    background: var(--af-bg);
                    color: var(--af-text);
                    font-family: var(--font-sans);
                }
                .main-content {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }
                .page-content {
                    flex: 1;
                    overflow-y: auto;
                    padding: 32px;
                }
            </style>
            
            <app-sidebar></app-sidebar>
            
            <div class="main-content">
                <app-topbar></app-topbar>
                <div class="page-content" id="page-container">
                    <!-- Page content injected here dynamically -->
                </div>
            </div>
        `;
        
        // Inject active page
        const container = this.shadowRoot.getElementById('page-container');
        const pageEl = document.createElement(`page-${state.currentPage}`);
        container.appendChild(pageEl);
    }
}

customElements.define('app-shell', AppShell);
