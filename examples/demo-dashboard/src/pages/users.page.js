/**
 * Demo Dashboard — Users Page
 * User management table with premium UI.
 */
import state from '../state/store.js';

export class PageUsers extends HTMLElement {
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
                .actions-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                }
                .btn-primary {
                    background: #2D65FF;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    padding: 8px 16px;
                    font-size: 14px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: background 0.2s;
                }
                .btn-primary:hover {
                    background: #1C51E6;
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
                    text-transform: capitalize;
                }
                .badge.active { background: rgba(30,181,58,0.15); color: #1EB53A; }
                .badge.inactive { background: rgba(139,141,151,0.15); color: #8B8D97; }
                
                .role-badge {
                    background: var(--af-bg);
                    border: 1px solid var(--af-border);
                    border-radius: 4px;
                    padding: 2px 6px;
                    font-size: 12px;
                    color: #fff;
                    font-family: var(--font-mono, monospace);
                }
                
                .user-details {
                    display: flex;
                    flex-direction: column;
                }
                .user-email {
                    font-size: 12px;
                    color: var(--af-text-muted);
                    margin-top: 4px;
                }
            </style>
            
            <div class="card">
                <div class="actions-header">
                    <h2>User Management</h2>
                    <button class="btn-primary">+ Add User</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Last Login</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${(state.users || []).map(u => `
                            <tr>
                                <td>
                                    <div class="user-details">
                                        <strong>${u.name}</strong>
                                        <span class="user-email">${u.email}</span>
                                    </div>
                                </td>
                                <td><span class="role-badge">${u.role}</span></td>
                                <td><span class="badge ${u.status}">${u.status}</span></td>
                                <td style="color: var(--af-text-muted);">${u.lastLogin}</td>
                                <td>
                                    <button style="padding: 4px 12px; border: 1px solid var(--af-border); background: transparent; color: #fff; border-radius: 4px; cursor: pointer; margin-right: 8px;">
                                        Edit
                                    </button>
                                    <button style="padding: 4px 12px; border: 1px solid var(--af-border); background: transparent; color: #E5484D; border-radius: 4px; cursor: pointer;">
                                        Delete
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
customElements.define('page-users', PageUsers);
