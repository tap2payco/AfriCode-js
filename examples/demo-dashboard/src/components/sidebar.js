/**
 * Demo Dashboard — Sidebar
 */
import state from '../state/store.js';

export class AppSidebar extends HTMLElement {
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

    navigate(e, page) {
        e.preventDefault();
        state.currentPage = page;
    }

    render() {
        const p = state.currentPage;
        this.shadowRoot.innerHTML = `
            <style>
                aside {
                    width: 240px;
                    background: var(--af-surface, #1A1D27);
                    border-right: 1px solid var(--af-border, rgba(255,255,255,0.08));
                    display: flex;
                    flex-direction: column;
                    padding: 24px 0;
                    height: 100%;
                }
                .brand {
                    padding: 0 24px;
                    margin-bottom: 32px;
                    font-weight: 700;
                    color: var(--af-accent, #1EB53A);
                }
                nav ul { list-style: none; padding: 0; margin: 0; }
                nav a {
                    display: block;
                    padding: 12px 24px;
                    color: var(--af-text-muted, #8B8D97);
                    text-decoration: none;
                    font-size: 14px;
                    font-weight: 500;
                    border-left: 3px solid transparent;
                }
                nav a:hover, nav a:focus-visible {
                    background: var(--af-surface-hover, #22252F);
                    color: var(--af-text, #fff);
                    outline: none;
                }
                nav a:focus-visible {
                    box-shadow: inset 0 0 0 2px var(--af-accent);
                }
                nav a.active {
                    color: var(--af-accent);
                    border-left-color: var(--af-accent);
                    background: var(--af-accent-glow, rgba(30,181,58,0.15));
                }
            </style>
            
            <aside aria-label="Main Navigation">
                <div class="brand">🌍 AfriCode Ops</div>
                <nav>
                    <ul>
                        <li><a href="#" class="${p === 'dashboard' ? 'active' : ''}" id="nav-dashboard">Dashboard</a></li>
                        <li><a href="#" class="${p === 'users' ? 'active' : ''}" id="nav-users">Users</a></li>
                        <li><a href="#" class="${p === 'plugins' ? 'active' : ''}" id="nav-plugins">Plugins Ecosystem</a></li>
                    </ul>
                </nav>
            </aside>
        `;
        
        ['dashboard', 'users', 'plugins'].forEach(page => {
            this.shadowRoot.getElementById(`nav-${page}`).addEventListener('click', (e) => this.navigate(e, page));
        });
    }
}

customElements.define('app-sidebar', AppSidebar);
