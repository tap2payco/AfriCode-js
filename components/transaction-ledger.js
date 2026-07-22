import { AfriCodeComponent, registerComponent } from './base.js';

const styles = `
  :host {
    display: block;
    color: var(--af-smart-text, var(--af-text, #172033));
    font-family: var(--af-font-family, Inter, system-ui, sans-serif);
  }

  .ledger {
    display: grid;
    gap: 10px;
  }

  .row {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 12px;
    padding: 12px;
    border: 1px solid var(--af-smart-border, var(--af-border, #d8dee8));
    border-radius: 8px;
    background: var(--af-smart-surface, var(--af-surface, #ffffff));
  }

  .status,
  .empty {
    color: var(--af-smart-muted, var(--af-muted, #647084));
    font-size: 0.84rem;
  }

  .amount {
    font-weight: 760;
  }

  .error {
    color: var(--af-smart-danger, var(--af-danger, #b42318));
  }
`;

function formatCurrency(value, currency) {
  return `${currency || 'TZS'} ${Number(value || 0).toLocaleString('en-US')}`;
}

export class AfriTransactionLedger extends AfriCodeComponent {
  static get observedAttributes() {
    return ['endpoint'];
  }

  connectedCallback() {
    this.renderShell('Loading transactions');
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

  renderShell(message = '') {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <div class="ledger" role="list"></div>
    `;

    if (message) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = message;
      this.shadowRoot.querySelector('.ledger').append(empty);
    }
  }

  renderTransactions(transactions) {
    this.renderShell();
    const ledger = this.shadowRoot.querySelector('.ledger');

    if (!transactions.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'No transactions yet.';
      ledger.append(empty);
      return;
    }

    ledger.replaceChildren(...transactions.map((tx) => {
      const row = document.createElement('article');
      const details = document.createElement('div');
      const counterparty = document.createElement('strong');
      const status = document.createElement('div');
      const amount = document.createElement('span');

      row.className = 'row';
      row.setAttribute('role', 'listitem');
      status.className = 'status';
      amount.className = 'amount';
      counterparty.textContent = tx.counterparty || tx.id || 'Transaction';
      status.textContent = tx.status || tx.type || 'pending';
      amount.textContent = formatCurrency(tx.amount, tx.currency);

      details.append(counterparty, status);
      row.append(details, amount);
      return row;
    }));
  }

  renderError(message) {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <div class="empty error"></div>
    `;
    this.shadowRoot.querySelector('.empty').textContent = message;
  }

  async load() {
    try {
      const response = await fetch(this.endpoint);
      const data = await response.json();
      const transactions = Array.isArray(data.transactions) ? data.transactions : [];

      if (!response.ok || data.ok === false) {
        throw new Error(data.error || 'Ledger data unavailable.');
      }

      this.renderTransactions(transactions);
      this.emit('af-ledger-load', { transactions });
    } catch (error) {
      this.renderError('Transaction ledger unavailable.');
      this.emit('af-ledger-error', { message: error.message });
    }
  }
}

registerComponent('af-transaction-ledger', AfriTransactionLedger);
