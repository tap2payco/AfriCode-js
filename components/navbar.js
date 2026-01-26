/**
 * AfriCode Navigation Bar Component
 * 
 * Responsive navigation with logo, links, and mobile menu.
 * Suitable for: All websites and web applications
 * 
 * @module components/navbar
 */

import { AfriCodeComponent, registerComponent } from './base.js';
import { store } from '../core/store.js';
import { subscribe } from '../core/state.js';

export class AfriNavbar extends AfriCodeComponent {
  static get observedAttributes() {
    return ['theme', 'logo', 'sticky'];
  }

  constructor() {
    super();
    this._isOpen = false;
    this._unsubscribe = null;
    this.render();
  }

  connectedCallback() {
    super.connectedCallback();

    // Mobile toggle
    this.shadowRoot.querySelector('.menu-toggle')?.addEventListener('click', () => {
      this._isOpen = !this._isOpen;
      // logic to update internal class for mobile menu ...
      const navLinks = this.shadowRoot.querySelector('.nav-links');
      const toggle = this.shadowRoot.querySelector('.menu-toggle');
      if (navLinks) navLinks.classList.toggle('open', this._isOpen);
      if (toggle) toggle.classList.toggle('open', this._isOpen);
    });

    // Subscribe to store for active page
    this._unsubscribe = subscribe(() => {
      // Logic to highlight active link could go here
      // For now, we just ensure it re-renders if theme changes (future proofing)
    });
  }

  disconnectedCallback() {
    if (this._unsubscribe) this._unsubscribe();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const theme = this.getAttribute('theme') || 'tanzania';
    const logo = this.getAttribute('logo') || '🌍 AfriCode';
    const sticky = this.hasAttribute('sticky');

    const themes = {
      tanzania: { bg: '#1EB53A', text: '#FFFFFF', accent: '#FCD116' },
      maasai: { bg: '#8B0000', text: '#FFFFFF', accent: '#FF0000' },
      ndebele: { bg: '#4169E1', text: '#FFFFFF', accent: '#FFD700' },
      dark: { bg: '#1a1a2e', text: '#FFFFFF', accent: '#00A3DD' }
    };
    const t = themes[theme] || themes.tanzania;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }
        nav {
          background: ${t.bg}; 
          color: ${t.text};
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 70px;
          ${sticky ? 'position: sticky; top: 0; z-index: 1000;' : ''}
          border-bottom: 4px solid ${t.accent};
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        /* Rainbow Border */
        nav::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, #1EB53A, #FCD116, #00A3DD, #1EB53A);
          background-size: 200% 100%;
          animation: borderFlow 10s linear infinite;
        }

        @keyframes borderFlow {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }

        .logo {
          font-size: 1.5rem;
          font-weight: 800;
          text-decoration: none;
          color: white;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .nav-links {
          display: flex;
          gap: 24px;
          align-items: center;
          list-style: none;
          margin: 0; padding: 0;
        }

        .nav-links ::slotted(a) {
          color: #94a3b8; /* --text-muted */
          text-decoration: none;
          padding: 8px 12px;
          border-radius: 6px;
          transition: all 0.2s ease;
          font-weight: 500;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .nav-links ::slotted(a:hover),
        .nav-links ::slotted(a.active) {
          color: #FCD116; /* --afri-gold */
          background: rgba(255, 255, 255, 0.05);
        }

        /* Hamburger Toggle */
        .menu-toggle {
          display: none;
          flex-direction: column;
          gap: 6px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          z-index: 1001;
        }

        .menu-toggle span {
          width: 24px;
          height: 2px;
          background: white;
          border-radius: 2px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Mobile State */
        .menu-toggle.open span:nth-child(1) { transform: rotate(45deg) translate(5px, 6px); }
        .menu-toggle.open span:nth-child(2) { opacity: 0; }
        .menu-toggle.open span:nth-child(3) { transform: rotate(-45deg) translate(6px, -6px); }

        @media(max-width: 768px) {
          .menu-toggle { display: flex; }
          .nav-links {
            position: fixed;
            top: 70px; left: 0; right: 0;
            background: #0f172a;
            flex-direction: column;
            padding: 24px;
            gap: 8px;
            border-bottom: 1px solid #334155;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            opacity: 0;
            transform: translateY(-20px);
            pointer-events: none;
            transition: all 0.3s cubic-bezier(0.1, 0.9, 0.2, 1.0);
          }
          .nav-links.open {
            opacity: 1; transform: translateY(0); pointer-events: auto;
          }
          .nav-links ::slotted(a) {
            width: 100%; display: block; text-align: center; padding: 16px; font-size: 1.1rem; border-radius: 8px;
          }
          .nav-links ::slotted(a:hover) { background: #1e293b; }
        }
      </style>

      <nav>
        <a href="/" class="logo">${logo}</a>
        <button class="menu-toggle" aria-label="Toggle menu" aria-expanded="${this._isOpen}">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div class="nav-links">
          <slot></slot>
        </div>
      </nav>
    `;
  }
}

registerComponent('af-navbar', AfriNavbar);
export default AfriNavbar;
