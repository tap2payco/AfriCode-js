import { AfriCodeComponent, registerComponent, html } from './base.js';

class ThemeToggle extends AfriCodeComponent {
    constructor() {
        super();
        this.currentTheme = 'dark';
    }

    connectedCallback() {
        this.loadStyles();
        
        // Check initial theme from document element or localStorage
        const storedTheme = localStorage.getItem('africode-theme');
        if (storedTheme) {
            this.currentTheme = storedTheme;
            document.documentElement.setAttribute('data-theme', storedTheme);
        } else {
            const hasLightMode = window.matchMedia('(prefers-color-scheme: light)').matches;
            this.currentTheme = hasLightMode ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', this.currentTheme);
        }

        this.render();
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('africode-theme', this.currentTheme);
        
        // Dispatch event for other components that might need JS-level awareness
        window.dispatchEvent(new CustomEvent('theme-changed', { 
            detail: { theme: this.currentTheme } 
        }));

        this.render();
    }

    render() {
        const isDark = this.currentTheme === 'dark';
        
        this.shadowRoot.innerHTML = html`
            <style>
                .toggle-btn {
                    background: var(--bg-surface-elevated, var(--afri-obsidian));
                    border: 1px solid var(--border-color);
                    color: var(--text-main);
                    padding: var(--space-8) var(--space-13);
                    border-radius: var(--radius-lg);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-family: var(--font-body);
                    font-size: 0.9rem;
                    transition: all 0.3s var(--ease-snap);
                }
                .toggle-btn:hover {
                    border-color: var(--brand-green);
                    transform: translateY(-2px);
                }
                .icon {
                    font-size: 1.1rem;
                }
            </style>
            
            <button class="toggle-btn" @click="\${() => this.toggleTheme()}">
                <span class="icon">\${isDark ? '🌙' : '☀️'}</span>
                <span>\${isDark ? 'Dark Mode' : 'Light Mode'}</span>
            </button>
        `;

        // Attach event listener natively since simple html tagged template doesn't bind events directly in this framework yet
        const btn = this.shadowRoot.querySelector('.toggle-btn');
        if (btn) {
            btn.addEventListener('click', () => this.toggleTheme());
        }
    }
}

registerComponent('af-theme-toggle', ThemeToggle);
export default ThemeToggle;
