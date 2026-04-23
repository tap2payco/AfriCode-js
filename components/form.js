import { AfriCodeComponent, registerComponent } from './base.js';
import { Validation, schemas } from '../core/validation.js';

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
    static get observedAttributes() { return ['action', 'method', 'error', 'success', 'schema']; }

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

        // Get validation schema
        const schemaName = this.getAttribute('schema');
        const schema = schemaName ? this._getSchema(schemaName) : null;

        // derived from attributes
        const action = this.getAttribute('action');
        const method = this.getAttribute('method') || 'GET';

        // Collect form data from native controls
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Include custom af-input values that live in shadow DOM
        Array.from(this.querySelectorAll('af-input')).forEach((customInput) => {
            const name = customInput.getAttribute('name');
            if (name) {
                data[name] = customInput.value;
            }
        });

        // Validate if schema provided
        if (schema) {
            const validationResult = Validation.validate(schema, data);
            if (!validationResult.success) {
                this._showValidationErrors(validationResult.errors);
                this.emit('af-validation-error', { errors: validationResult.errors });
                return;
            }
        }

        if (!action) {return;}

        // Loading State
        if (submitBtn) {
            var originalText = submitBtn.textContent;
            submitBtn.textContent = 'Wait...';
            submitBtn.disabled = true;
        }

        try {
            const response = await fetch(action, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.emit('success', await response.json());
                this.setAttribute('success', 'Form submitted successfully!');
                this.removeAttribute('error');
            } else {
                const errorData = await response.text();
                this.emit('error', errorData);
                this.setAttribute('error', errorData);
                this.removeAttribute('success');
            }
        } catch (err) {
            this.emit('error', err.message);
            this.setAttribute('error', err.message);
            this.removeAttribute('success');
        } finally {
            if (submitBtn) {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        }
    }

    _getSchema(schemaName) {
        return schemas[schemaName] || null;
    }

    _showValidationErrors(errors) {
        // Clear previous errors
        this.shadowRoot.querySelectorAll('.field-error').forEach(el => el.remove());

        // Show errors on corresponding inputs
        Object.entries(errors).forEach(([fieldName, errorMessage]) => {
            const input = this.querySelector(`[name="${fieldName}"]`);
            if (input) {
                // For custom af-input components
                if (input.tagName === 'AF-INPUT') {
                    input.setAttribute('error', errorMessage);
                } else {
                    // For regular inputs, add error display
                    const errorDiv = document.createElement('div');
                    errorDiv.className = 'field-error';
                    errorDiv.textContent = errorMessage;
                    errorDiv.style.color = 'red';
                    errorDiv.style.fontSize = '12px';
                    errorDiv.style.marginTop = '4px';
                    input.parentNode.insertBefore(errorDiv, input.nextSibling);
                }
            }
        });
    }
}

registerComponent('af-form', AfriForm);
export default AfriForm;
