import { AfriCodeComponent, registerComponent } from './base.js';

/**
 * Smart Form Component
 * Handles submission, loading state, and validation.
 * 
 * Usage:
 * <af-form action="/api/login" method="POST">
 *   <af-input name="email"></af-input>
 * </af-form>
 */
export class AfriForm extends AfriCodeComponent {
    static get observedAttributes() { return ['action', 'method']; }

    constructor() {
        super();
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    connectedCallback() {
        this.render();
        this.shadowRoot.querySelector('form').addEventListener('submit', this.handleSubmit);
        this.loadStyles();
    }

    async handleSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const submitBtn = this.querySelector('[type="submit"]') || this.shadowRoot.querySelector('button[type="submit"]');

        // derived from attributes
        const action = this.getAttribute('action');
        const method = this.getAttribute('method') || 'GET';

        if (!action) {return;}

        // Loading State
        if (submitBtn) {
            var originalText = submitBtn.textContent;
            submitBtn.textContent = 'Wait...';
            submitBtn.disabled = true;
        }

        try {
            const formData = new FormData(form);
            // Collect slotted input values if they are custom components
            // This requires inputs to emit events or expose value, 
            // for v1 we assume standards-compliant or internal FormData gathering

            const data = Object.fromEntries(formData.entries());

            const response = await fetch(action, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.emit('success', await response.json());
            } else {
                this.emit('error', await response.text());
            }
        } catch (err) {
            this.emit('error', err.message);
        } finally {
            if (submitBtn) {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        }
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host { display: block; }
                form { display: flex; flex-direction: column; gap: var(--space-21); }
            </style>
            <form>
                <slot></slot>
            </form>
        `;
    }
}

registerComponent('af-form', AfriForm);
export default AfriForm;
