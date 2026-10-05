/**
 * AfriCode Sidebar Component
 * 
 * Collapsible side navigation with pattern header.
 * Reactively binded to the Global Store.
 * 
 * @module components/sidebar
 */

import { AfriCodeComponent, registerComponent } from './base.js';
import { store, actions } from '../core/store.js';
import { subscribe } from '../core/state.js';

export class AfriSidebar extends AfriCodeComponent {
  static get observedAttributes() {
    return ['position'];
  }

  constructor() {
    super();
    this._unsubscribe = null;
  }

  connectedCallback() {
    super.connectedCallback();

    // Subscribe to store updates
    this._unsubscribe = subscribe(() => {
      this.updateUI();
    });

    // Initial render
    this.render();
  }

  disconnectedCallback() {
    if (this._unsubscribe) {
      this._unsubscribe();
    }
  }

  updateUI() {
    // Reactive update: minimal DOM manipulation
    const collapsed = store.ui.sidebarCollapsed;
    const sidebar = this.shadowRoot.querySelector('.sidebar');
    const title = this.shadowRoot.querySelector('.sidebar-title');
    const toggleBtn = this.shadowRoot.getElementById('toggle');
    const content = this.shadowRoot.querySelector('.sidebar-content');

    // Apply changes if elements exist (shadowDOM might be lazy)
    if (sidebar) {sidebar.style.width = collapsed ? '60px' : '260px';}
    if (title) {title.style.opacity = collapsed ? '0' : '1';}
    if (content) {content.style.padding = collapsed ? '12px' : '20px';}
    if (toggleBtn) {toggleBtn.innerHTML = collapsed ? '→' : '← Collapse';}
  }

  render() {
    const position = this.getAttribute('position') || 'left';
    // Read initial state from store
    const collapsed = store.ui.sidebarCollapsed;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          position: fixed;
          top: 0;
          ${position}: 0;
          height: 100vh;
          z-index: 900;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .sidebar {
          width: ${collapsed ? '60px' : '260px'};
          height: 100%;
          background: #121212;
          border-${position === 'left' ? 'right' : 'left'}: 1px solid #1e1e1e;
          display: flex;
          flex-direction: column;
          transition: width 0.3s var(--ease-drum, ease);
          overflow: hidden;
        }

        .sidebar-header {
          padding: 20px;
          border-bottom: 1px solid #1e1e1e;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .sidebar-logo {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #1EB53A, #FCD116);
          border-radius: 8px;
          flex-shrink: 0;
        }

        .sidebar-title {
          font-weight: 700;
          font-size: 1.1rem;
          color: #FCD116;
          white-space: nowrap;
          opacity: ${collapsed ? 0 : 1};
          transition: opacity 0.2s;
        }

        .sidebar-content {
          flex: 1;
          padding: ${collapsed ? '12px' : '20px'};
          overflow-y: auto;
        }

        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid #1e1e1e;
        }

        .toggle-btn {
          width: 100%;
          padding: 10px;
          background: #1e1e1e;
          border: none;
          border-radius: 8px;
          color: #a0a0a0;
          cursor: pointer;
          font-size: 0.85rem;
          transition: all 0.2s;
        }

        .toggle-btn:hover {
          background: #2a2a2a;
          color: #1EB53A;
        }

        /* Slotted Content Styles */
        ::slotted(a), ::slotted(button) {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          color: #a0a0a0;
          text-decoration: none;
          border-radius: 8px;
          margin-bottom: 4px;
          transition: all 0.2s;
        }

        ::slotted(a:hover), ::slotted(button:hover) {
          background: #1e1e1e;
          color: #1EB53A;
        }
      </style>

      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-logo"></div>
          <span class="sidebar-title">AfriCode</span>
        </div>
        <nav class="sidebar-content">
          <slot></slot>
        </nav>
        <div class="sidebar-footer">
          <button class="toggle-btn" id="toggle">
            ${collapsed ? '→' : '← Collapse'}
          </button>
        </div>
      </aside>
    `;

    this.shadowRoot.getElementById('toggle').addEventListener('click', () => {
      actions.toggleSidebar(); // Dispatch action to store
    });
  }
}

registerComponent('af-sidebar', AfriSidebar);
export default AfriSidebar;
