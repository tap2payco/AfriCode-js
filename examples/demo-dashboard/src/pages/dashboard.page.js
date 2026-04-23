/**
 * Demo Dashboard — Overview Page
 */
import state from '../state/store.js';

export class PageDashboard extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
    }

    render() {
        const stats = state.stats;
        this.shadowRoot.innerHTML = `
            <style>
                .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 24px; margin-bottom: 32px; }
                .card {
                    background: var(--af-surface, #1A1D27);
                    border: 1px solid var(--af-border, rgba(255,255,255,0.08));
                    border-radius: 12px;
                    padding: 24px;
                }
                .card-title { font-size: 13px; color: var(--af-text-muted, #8B8D97); margin-bottom: 8px; }
                .card-value { font-size: 32px; font-weight: 700; color: var(--af-text, #fff); }
                h2 { margin: 0 0 16px 0; font-size: 18px; font-weight: 600; color: var(--af-text); }
                
                table { width: 100%; border-collapse: collapse; text-align: left; font-size: 14px; }
                th { padding: 12px; color: var(--af-text-muted); border-bottom: 1px solid var(--af-border); font-weight: 500; }
                td { padding: 12px; border-bottom: 1px solid var(--af-border); color: var(--af-text); }
                tr:hover td { background: var(--af-surface-hover, #22252F); }
            </style>
            
            <div class="grid">
                <div class="card">
                    <div class="card-title">Total Users</div>
                    <div class="card-value">${stats.totalUsers}</div>
                </div>
                <div class="card">
                    <div class="card-title">Active Projects</div>
                    <div class="card-value">${stats.activeProjects}</div>
                </div>
                <div class="card">
                    <div class="card-title">Requests Today</div>
                    <div class="card-value">${stats.requestsToday}</div>
                </div>
            </div>
            
            <div class="card">
                <h2>Recent Activity</h2>
                <table>
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Action</th>
                            <th>Resource</th>
                            <th>Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${state.recentActivity.map(act => `
                            <tr>
                                <td>${act.user}</td>
                                <td>${act.action}</td>
                                <td><code>${act.resource}</code></td>
                                <td>${act.time}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
}
customElements.define('page-dashboard', PageDashboard);
