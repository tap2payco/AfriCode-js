import { AfriCodeComponent, registerComponent } from './base.js';

const styles = `
  :host {
    display: block;
    color: var(--af-smart-text, var(--af-text, #172033));
    font-family: var(--af-font-family, Inter, system-ui, sans-serif);
  }

  .wallet {
    display: grid;
    gap: 8px;
    padding: 16px;
    border: 1px solid var(--af-smart-border, var(--af-border, #d8dee8));
    border-radius: 8px;
    background: var(--af-smart-surface, var(--af-surface, #ffffff));
  }

  .label,
  .meta {
    color: var(--af-smart-muted, var(--af-muted, #647084));
    font-size: 0.84rem;
  }

  .amount {
    font-size: 1.8rem;
    font-weight: 760;
  }

  .error {
    color: var(--af-smart-danger, var(--af-danger, #b42318));
  }
`;

function formatCurrency(value, currency) {
  return `${currency || 'TZS'} ${Number(value || 0).toLocaleString('en-US')}`;
}

export class AfriWalletBalance extends AfriCodeComponent {
  static get observedAttributes() {
    return ['endpoint'];
  }

  connectedCallback() {
    this.renderLoading();
    this.load();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this.load();
    }
  }

  get endpoint() {
    return this.getAttribute('endpoint') || '/api/wallet';
  }

  renderLoading() {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <article class="wallet">
        <span class="label">Available balance</span>
        <strong class="amount">Loading</strong>
        <span class="meta">Fetching wallet</span>
      </article>
    `;
  }

  renderWallet(wallet) {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <article class="wallet">
        <span class="label">Available balance</span>
        <strong class="amount"></strong>
        <span class="meta"></span>
      </article>
    `;

    this.shadowRoot.querySelector('.amount').textContent = formatCurrency(wallet.availableBalance, wallet.currency);
    this.shadowRoot.querySelector('.meta').textContent = `Ledger ${formatCurrency(wallet.ledgerBalance, wallet.currency)} · Daily limit ${formatCurrency(wallet.dailyLimit, wallet.currency)}`;
  }

  renderError(message) {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <article class="wallet">
        <span class="label">Available balance</span>
        <strong class="amount error">Unavailable</strong>
        <span class="meta error"></span>
      </article>
    `;
    this.shadowRoot.querySelector('.meta').textContent = message;
  }

  async load() {
    try {
      const response = await fetch(this.endpoint);
      const data = await response.json();

      if (!response.ok || data.ok === false || !data.wallet) {
        throw new Error(data.error || 'Wallet data unavailable.');
      }

      this.renderWallet(data.wallet);
      this.emit('af-wallet-load', data);
    } catch (error) {
      this.renderError('Wallet API is unavailable.');
      this.emit('af-wallet-error', { message: error.message });
    }
  }
}

registerComponent('af-wallet-balance', AfriWalletBalance);
