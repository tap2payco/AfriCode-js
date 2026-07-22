/**
 * AfriCode Navigation Drawer Component
 * 
 * A responsive navigation drawer that works on mobile and desktop
 * with smooth animations and accessibility features.
 * 
 * @module components/nav-drawer
 */

import { AfriCodeComponent, html } from './base.js';

export class AfriNavDrawer extends AfriCodeComponent {
    constructor() {
        super();
        this.isOpen = false;
        this.position = this.getAttribute('position') || 'left'; // left or right
        this.width = this.getAttribute('width') || '280px';
        this.overlay = this.hasAttribute('overlay');
    }

    static get observedAttributes() {
        return ['open', 'position', 'width', 'overlay'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case 'open':
                this.isOpen = newValue !== null;
                this.render();
                break;
            case 'position':
                this.position = newValue;
                break;
            case 'width':
                this.width = newValue;
                break;
            case 'overlay':
                this.overlay = newValue !== null;
                break;
        }
    }

    connectedCallback() {
        super.connectedCallback();
        this.addEventListener('keydown', this.handleKeyDown);
        this.loadStyles();
    }

    disconnectedCallback() {
        this.removeEventListener('keydown', this.handleKeyDown);
    }

    handleKeyDown = (e) => {
        if (e.key === 'Escape' && this.isOpen) {
            this.close();
        }
    }

    toggle() {
        this.isOpen ? this.close() : this.open();
    }

    open() {
        this.isOpen = true;
        this.setAttribute('open', '');
        this.render();
        this.emit('af-navdrawer-open', { drawer: this });
    }

    close() {
        this.isOpen = false;
        this.removeAttribute('open');
        this.render();
        this.emit('af-navdrawer-close', { drawer: this });
    }

    render() {
        if (!this.shadowRoot) return;

        // Apply styles first
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    position: fixed;
                    z-index: 1000;
                }

                .nav-drawer {
                    position: fixed;
                    top: 0;
                    ${this.position}: 0;
                    width: ${this.width};
                    height: 100vh;
                    background: var(--af-bg, #ffffff);
                    box-shadow: var(--af-shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1));
                    transform: translateX(${this.position === 'left' ? '-100%' : '100%'});
                    transition: transform 0.3s ease-in-out;
                    overflow-y: auto;
                    z-index: 1001;
                }

                .nav-drawer.open {
                    transform: translateX(0);
                }

                .nav-drawer-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100vw;
                    height: 100vh;
                    background: rgba(0, 0, 0, 0.5);
                    opacity: 0;
                    visibility: hidden;
                    transition: opacity 0.3s ease-in-out, visibility 0.3s ease-in-out;
                    z-index: 1000;
                }

                .nav-drawer-overlay.open {
                    opacity: 1;
                    visibility: visible;
                }

                .nav-drawer-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1rem;
                    border-bottom: 1px solid var(--af-border-color, #e5e7eb);
                }

                .nav-drawer-title {
                    margin: 0;
                    font-size: 1.25rem;
                    font-weight: 600;
                }

                .close-btn {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    padding: 0.25rem;
                    border-radius: 4px;
                }

                .close-btn:hover {
                    background: var(--af-hover-bg, #f3f4f6);
                }

                .nav-drawer-content {
                    padding: 1rem;
                }

                .nav-item {
                    display: block;
                    padding: 0.75rem 1rem;
                    text-decoration: none;
                    color: var(--af-text, #1f2937);
                    border-radius: 6px;
                    margin-bottom: 0.25rem;
                    transition: background-color 0.2s;
                }

                .nav-item:hover {
                    background-color: var(--af-hover-bg, #f3f4f6);
                }

                .nav-item.active {
                    background-color: var(--af-primary, #10b981);
                    color: white;
                }
            </style>

            ${this.overlay ? `<div class="nav-drawer-overlay ${this.isOpen ? 'open' : ''}" part="overlay"></div>` : ''}

            <aside class="nav-drawer ${this.isOpen ? 'open' : ''}" part="drawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
                <header class="nav-drawer-header" part="header">
                    <h2 class="nav-drawer-title" part="title"><slot name="title">Menu</slot></h2>
                    <button class="close-btn" part="close-button" @click="${() => this.close()}" aria-label="Close menu">✕</button>
                </header>
                <div class="nav-drawer-content" part="content">
                    <slot name="content"></slot>
                </div>
            </aside>
        `;

        // Add event listener to overlay if it exists
        if (this.overlay) {
            const overlay = this.shadowRoot.querySelector('.nav-drawer-overlay');
            if (overlay) {
                overlay.addEventListener('click', () => this.close());
            }
        }
    }

    // Allow programmatic access to menu items
    getItems() {
        return this.querySelectorAll('[slot="content"] .nav-item');
    }

    setActiveItem(selector) {
        const items = this.getItems();
        items.forEach(item => item.classList.remove('active'));
        const activeItem = this.querySelector(selector);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }
}

// Register the component
import { registerComponent } from './base.js';
registerComponent('af-nav-drawer', AfriNavDrawer);

export default AfriNavDrawer;