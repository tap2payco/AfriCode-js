/**
 * Demo Dashboard — Plugins Ecosystem Page
 * The "wow" feature showing loaded/disabled plugins, hooks, status.
 */
import state from '../state/store.js';

export class PagePlugins extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                h2 { margin: 0 0 24px 0; font-size: 20px; font-weight: 600; color: var(--af-text, #fff); }
                .card {
                    background: var(--af-surface, #1A1D27);
                    border: 1px solid var(--af-border, rgba(255,255,255,0.08));
                    border-radius: 12px;
                    padding: 24px;
                }
                table { width: 100%; border-collapse: collapse; text-align: left; font-size: 14px; }
                th { padding: 12px; color: var(--af-text-muted); border-bottom: 1px solid var(--af-border); font-weight: 500; }
                td { padding: 16px 12px; border-bottom: 1px solid var(--af-border); color: var(--af-text); }
                tr:hover td { background: var(--af-surface-hover, #22252F); }
                
                .badge {
                    display: inline-block;
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    font-weight: 600;
                    text-transform: uppercase;
                }
                .badge.active { background: rgba(30,181,58,0.15); color: #1EB53A; }
                .badge.disabled { background: rgba(139,141,151,0.15); color: #8B8D97; }
                .badge.error { background: rgba(229,72,77,0.15); color: #E5484D; }
                
                .hook-tag {
                    display: inline-block;
                    margin: 0 4px 4px 0;
                    padding: 2px 6px;
                    background: var(--af-bg);
                    border: 1px solid var(--af-border);
                    border-radius: 4px;
                    font-size: 11px;
                    font-family: var(--font-mono, monospace);
                    color: #fff;
                }
                .error-msg { display: block; margin-top: 8px; font-size: 12px; color: #E5484D; }
            </style>
            
            <div class="card">
                <h2>Ecosystem Registry</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Plugin Name</th>
                            <th>Version</th>
                            <th>Status</th>
                            <th>Bound Hooks</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${state.plugins.map(p => `
                            <tr>
                                <td><strong>${p.name}</strong></td>
                                <td>v${p.version}</td>
                                <td>
                                    <span class="badge ${p.status}">${p.status}</span>
                                    ${p.error ? `<span class="error-msg">${p.error}</span>` : ''}
                                </td>
                                <td>
                                    ${p.hooks.map(h => `<span class="hook-tag">${h}</span>`).join('')}
                                </td>
                                <td>
                                    <button style="padding: 4px 12px; border: 1px solid var(--af-border); background: transparent; color: #fff; border-radius: 4px; cursor: pointer;">
                                        ${p.status === 'active' ? 'Disable' : 'Enable'}
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
}
customElements.define('page-plugins', PagePlugins);
