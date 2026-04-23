/**
 * AfriCode Language Switcher
 * A premium dropdown that uses native language names.
 */
import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriLanguageSwitcher extends AfriCodeComponent {
    static get observedAttributes() {
        return ['current'];
    }

    render() {
        const languages = [
            { code: 'en', name: 'English' },
            { code: 'sw', name: 'Kiswahili' },
            { code: 'fr', name: 'Français' },
            { code: 'ar', name: 'العربية', dir: 'rtl' },
            { code: 'am', name: 'አማርኛ' },
            { code: 'yo', name: 'Yorùbá' }
        ];

        const current = this.getAttribute('current') || 'en';
        const currentLang = languages.find(l => l.code === current) || languages[0];

        this.shadowRoot.innerHTML = html`
            <style>
                :host { display: inline-block; position: relative; font-family: var(--font-body); }
                .switcher-btn {
                    padding: 8px 16px;
                    background: var(--glass-bg);
                    border: 1px solid var(--glass-border);
                    border-radius: var(--radius-md);
                    color: var(--text-primary);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.3s ease;
                }
                .switcher-btn:hover { background: rgba(255,255,255,0.1); }
                .dropdown {
                    position: absolute;
                    top: calc(100% + 8px);
                    right: 0;
                    background: var(--afri-void);
                    border: 1px solid var(--glass-border);
                    border-radius: var(--radius-md);
                    padding: 8px;
                    display: none;
                    min-width: 150px;
                    z-index: 1000;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                }
                :host([open]) .dropdown { display: block; }
                .lang-option {
                    padding: 8px 12px;
                    border-radius: var(--radius-sm);
                    cursor: pointer;
                    transition: all 0.2s ease;
                }
                .lang-option:hover { background: var(--glass-bg); color: var(--accent-gold); }
            </style>

            <button class="switcher-btn">
                <span>🌍</span>
                <span>${currentLang.name}</span>
            </button>

            <div class="dropdown">
                ${languages.map(lang => html`
                    <div class="lang-option" data-code="${lang.code}" dir="${lang.dir || 'ltr'}">
                        ${lang.name}
                    </div>
                `)}
            </div>
        `;

        this.shadowRoot.querySelector('.switcher-btn').onclick = () => {
            this.toggleAttribute('open');
        };

        this.shadowRoot.querySelectorAll('.lang-option').forEach(opt => {
            opt.onclick = () => {
                const code = opt.dataset.code;
                this.setAttribute('current', code);
                this.removeAttribute('open');
                this.emit('lang-change', { code });

                // Demo logic: change document direction for Arabic
                if (code === 'ar') {
                    document.documentElement.dir = 'rtl';
                } else {
                    document.documentElement.dir = 'ltr';
                }
            };
        });
    }

    connectedCallback() {
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }
}

registerComponent('af-language-switcher', AfriLanguageSwitcher);
