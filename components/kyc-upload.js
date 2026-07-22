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
    padding: 16px;
    border: 1px solid var(--af-smart-border, var(--af-border, #d8dee8));
    border-radius: 8px;
    background: var(--af-smart-surface, var(--af-surface, #ffffff));
  }

  label {
    display: grid;
    gap: 6px;
    color: var(--af-smart-muted, var(--af-muted, #647084));
    font-size: 0.86rem;
  }

  input {
    width: 100%;
    border: 1px solid var(--af-smart-border, var(--af-border, #d8dee8));
    border-radius: 6px;
    padding: 10px;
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

  .hint,
  .message {
    color: var(--af-smart-muted, var(--af-muted, #647084));
    font-size: 0.84rem;
  }

  .message.error {
    color: var(--af-smart-danger, var(--af-danger, #b42318));
  }

  .message.success {
    color: var(--af-smart-success, var(--af-success, #087443));
  }
`;

const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);

export class AfriKycUpload extends AfriCodeComponent {
  static get observedAttributes() {
    return ['endpoint', 'max-size-mb'];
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
    return this.getAttribute('endpoint') || '/api/kyc';
  }

  get maxSizeMb() {
    return Number(this.getAttribute('max-size-mb') || 5);
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <form novalidate>
        <label>
          Identity document
          <input name="document" type="file" accept="application/pdf,image/jpeg,image/png" required />
        </label>
        <span class="hint">PDF, JPG, or PNG. Maximum ${this.maxSizeMb} MB.</span>
        <button type="submit">Upload for review</button>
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

  validateFile(file) {
    if (!file) {
      return { ok: false, code: 'FILE_REQUIRED', error: 'Choose an identity document.' };
    }

    if (!allowedTypes.has(file.type)) {
      return { ok: false, code: 'UNSUPPORTED_FILE_TYPE', error: 'Use a PDF, JPG, or PNG document.' };
    }

    if (file.size > this.maxSizeMb * 1024 * 1024) {
      return { ok: false, code: 'FILE_TOO_LARGE', error: `File must be ${this.maxSizeMb} MB or smaller.` };
    }

    return { ok: true };
  }

  async handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button');
    const file = form.elements.document.files?.[0];
    const validation = this.validateFile(file);

    if (!validation.ok) {
      this.setMessage(validation.error, 'error');
      this.emit('af-kyc-error', validation);
      return;
    }

    const payload = new FormData();
    payload.set('document', file, file.name);

    button.disabled = true;
    this.setMessage('Uploading document...');

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        body: payload
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.ok === false) {
        this.setMessage(data.error || 'Document upload failed.', 'error');
        this.emit('af-kyc-error', { response: data, status: response.status });
        return;
      }

      this.setMessage('Document received for review.', 'success');
      this.emit('af-kyc-success', data);
    } catch (error) {
      this.setMessage('KYC service unavailable.', 'error');
      this.emit('af-kyc-error', { code: 'NETWORK_ERROR', message: error.message });
    } finally {
      button.disabled = false;
    }
  }
}

registerComponent('af-kyc-upload', AfriKycUpload);
