import { AfriCodeComponent, registerComponent } from './base.js';

const styles = `
  :host {
    display: block;
    color: var(--af-smart-text, var(--af-text, #172033));
    font-family: var(--af-font-family, Inter, system-ui, sans-serif);
  }

  form {
    display: grid;
    gap: 12px;
  }

  label {
    display: grid;
    gap: 6px;
    color: var(--af-smart-muted, var(--af-muted, #647084));
    font-size: 0.86rem;
  }

  input {
    min-height: 42px;
    border: 1px solid var(--af-smart-border, var(--af-border, #d8dee8));
    border-radius: 6px;
    padding: 0 12px;
    background: var(--af-smart-field-bg, var(--af-surface-muted, #eef2f7));
    color: inherit;
  }

  button {
    min-height: 42px;
    border: 1px solid var(--af-smart-primary, var(--af-primary, #0f766e));
    border-radius: 6px;
    background: var(--af-smart-primary, var(--af-primary, #0f766e));
    color: var(--af-smart-primary-text, #ffffff);
    cursor: pointer;
    font: inherit;
    font-weight: 700;
  }

  button:disabled {
    cursor: wait;
    opacity: 0.7;
  }

  .message {
    min-height: 20px;
    color: var(--af-smart-muted, var(--af-muted, #647084));
    font-size: 0.86rem;
  }

  .message.error {
    color: var(--af-smart-danger, var(--af-danger, #b42318));
  }

  .message.success {
    color: var(--af-smart-success, var(--af-success, #087443));
  }
`;

function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export class AfriAuthForm extends AfriCodeComponent {
  static get observedAttributes() {
    return ['endpoint', 'button-label'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this.render();
    }
  }

  get endpoint() {
    return this.getAttribute('endpoint') || '/api/auth';
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <form novalidate>
        <label>
          Email
          <input name="email" type="email" autocomplete="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autocomplete="current-password" minlength="8" required />
        </label>
        <button type="submit">${this.getAttribute('button-label') || 'Continue'}</button>
        <div class="message" role="status" aria-live="polite"></div>
      </form>
    `;

    this.shadowRoot.querySelector('form').addEventListener('submit', (event) => this.handleSubmit(event));
  }

  setMessage(message, type = '') {
    const target = this.shadowRoot.querySelector('.message');
    target.className = type ? `message ${type}` : 'message';
    target.textContent = message;
  }

  async handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button');
    const payload = {
      email: form.elements.email.value.trim(),
      password: form.elements.password.value
    };

    if (!isEmail(payload.email) || payload.password.length < 8) {
      this.setMessage('Enter a valid email and password.', 'error');
      this.emit('af-auth-error', { code: 'INVALID_INPUT' });
      return;
    }

    button.disabled = true;
    this.setMessage('Checking credentials...');

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok || data.ok === false) {
        this.setMessage(data.error || 'Authentication failed.', 'error');
        this.emit('af-auth-error', { response: data, status: response.status });
        return;
      }

      this.setMessage('Authenticated.', 'success');
      this.emit('af-auth-success', data);
    } catch (error) {
      this.setMessage('Authentication service unavailable.', 'error');
      this.emit('af-auth-error', { code: 'NETWORK_ERROR', message: error.message });
    } finally {
      button.disabled = false;
    }
  }
}

registerComponent('af-auth-form', AfriAuthForm);
