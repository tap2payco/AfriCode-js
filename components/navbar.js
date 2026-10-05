/**
 * AfriCode Navigation Bar Component
 * 
 * Responsive navigation with logo, links, and mobile menu.
 * Suitable for: All websites and web applications
 * 
 * @module components/navbar
 */

import { AfriCodeComponent, registerComponent } from './base.js';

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
      const navLinks = this.shadowRoot.querySelector('.nav-links');
      const toggle = this.shadowRoot.querySelector('.menu-toggle');
      if (navLinks) {navLinks.classList.toggle('open', this._isOpen);}
      if (toggle) {
        toggle.classList.toggle('open', this._isOpen);
        toggle.setAttribute('aria-expanded', String(this._isOpen));
      }
    });
  }

  disconnectedCallback() {
    if (this._unsubscribe) {this._unsubscribe();}
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const theme = this.getAttribute('theme') || 'dark';
    const logo = this.getAttribute('logo') || 'AfriCode';
    // Fixed by default (historic behaviour); opt out with sticky="false"
    const sticky = this.getAttribute('sticky') !== 'false';

    const themes = {
      dark: { start: 'var(--afri-green, #1eb53a)', end: 'var(--afri-gold, #fcd116)', accent: 'var(--afri-gold, #fcd116)' },
      tanzania: { start: '#1EB53A', end: '#FCD116', accent: '#FCD116' },
      maasai: { start: '#FF0000', end: '#8B0000', accent: '#FF0000' },
      ndebele: { start: '#4169E1', end: '#FFFFFF', accent: '#4169E1' },
    };
    const t = themes[theme] || themes.dark;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          --nav-height: 80px;
        }

        nav {
          height: var(--nav-height);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-inline: 5%;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--glass-border);
          position: ${sticky ? 'fixed' : 'static'};
          top: 0;
          inset-inline: 0;
          z-index: 1000;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .logo-container {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          z-index: 1002;
        }

        .logo-mark {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, ${t.start}, ${t.end});
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 900;
          color: black;
          font-size: 1rem;
        }

        .logo-text {
          font-family: 'Outfit', 'Space Grotesk', sans-serif;
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.02em;
        }

        .nav-links {
          display: flex;
          gap: 32px;
          align-items: center;
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .nav-links ::slotted(a) {
          color: var(--text-muted);
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
          transition: all 0.2s ease;
          position: relative;
          padding: 8px 0;
        }

        .nav-links ::slotted(a:hover),
        .nav-links ::slotted(a.active) {
          color: var(--text-primary);
        }

        .nav-links ::slotted(a)::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 0;
          height: 2px;
          background: ${t.accent};
          transition: all 0.3s ease;
          transform: translateX(-50%);
        }

        .nav-links ::slotted(a:hover)::after,
        .nav-links ::slotted(a.active)::after {
          width: 100%;
        }

        /* Mobile Toggle */
        .menu-toggle {
          display: none;
          flex-direction: column;
          gap: 6px;
          background: none;
          border: none;
          cursor: pointer;
          z-index: 1002;
          padding: 8px;
        }

        .menu-toggle span {
          width: 24px;
          height: 2px;
          background: var(--text-primary);
          border-radius: 2px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Mobile State */
        .menu-toggle.open span:nth-child(1) { transform: translateY(8px) rotate(45deg); }
        .menu-toggle.open span:nth-child(2) { opacity: 0; transform: translateX(-10px); }
        .menu-toggle.open span:nth-child(3) { transform: translateY(-8px) rotate(-45deg); }

        @media (max-width: 768px) {
          .menu-toggle {
            display: flex;
          }

          .nav-links {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100vh;
            background: var(--bg-base, #020617);
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 24px;
            opacity: 0;
            visibility: hidden;
            transform: translateY(-20px);
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            z-index: 1001;
          }

          .nav-links.open {
            opacity: 1;
            visibility: visible;
            transform: translateY(0);
          }

          .nav-links ::slotted(a) {
            font-size: 1.5rem;
            font-weight: 700;
          }
        }
      </style>

      <nav>
        <a href="/" class="logo-container">
          <div class="logo-mark">A</div>
          <span class="logo-text">${logo}</span>
        </a>

        <button
          class="menu-toggle"
          aria-label="Toggle menu"
          aria-controls="nav-links"
          aria-expanded="${this._isOpen}"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div id="nav-links" class="nav-links ${this._isOpen ? 'open' : ''}">
          <slot></slot>
        </div>
      </nav>
    `;
  }
}

registerComponent('af-navbar', AfriNavbar);
export default AfriNavbar;
