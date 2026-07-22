import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Fintech Starter' };
}

export default function HomePage({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Fintech Starter',
    children: html`
      <main class="app-shell">
        <section class="topbar">
          <div class="brand">
            <span class="eyebrow">AfriCode Fintech Starter</span>
            <h1>Secure wallet operations</h1>
          </div>
          <div class="actions">
            <button class="button" id="theme-toggle" type="button">Toggle theme</button>
            <button class="button primary" id="auth-demo" type="button">Run auth check</button>
          </div>
        </section>

        <section class="grid">
          <div>
            <div class="metrics">
              <article class="metric">
                <span class="label">Available balance</span>
                <strong class="value" id="available-balance">Loading</strong>
                <span class="status good" id="wallet-status">Fetching wallet</span>
              </article>
              <article class="metric">
                <span class="label">Ledger balance</span>
                <strong class="value" id="ledger-balance">Loading</strong>
                <span class="status">Sandbox ledger</span>
              </article>
              <article class="metric">
                <span class="label">Daily limit</span>
                <strong class="value" id="daily-limit">Loading</strong>
                <span class="status warn">AML guarded</span>
              </article>
            </div>

            <article class="ledger">
              <h2>Transaction ledger</h2>
              <div class="ledger-list" id="ledger-list"></div>
            </article>
          </div>

          <aside class="form-panel">
            <section class="panel">
              <h2>Transfer simulation</h2>
              <form class="form-grid" id="transfer-form">
                <label>
                  Recipient
                  <input name="recipient" value="merchant_demo" autocomplete="off" />
                </label>
                <label>
                  Amount
                  <input name="amount" type="number" min="1" value="25000" />
                </label>
                <button class="button primary" type="submit">Submit transfer</button>
              </form>
            </section>

            <section class="panel">
              <h2>Webhook verification</h2>
              <button class="button" id="webhook-demo" type="button">Simulate payment webhook</button>
            </section>

            <div class="notice" id="notice">Ready to call the scaffolded API routes.</div>
          </aside>
        </section>
      </main>

      <script type="module">
        const formatTZS = (value) => 'TZS ' + Number(value || 0).toLocaleString('en-US');
        const notice = document.querySelector('#notice');

        function setNotice(message, type = '') {
          notice.className = type ? 'notice ' + type : 'notice';
          notice.textContent = message;
        }

        async function loadWallet() {
          const response = await fetch('/api/wallet');
          const data = await response.json();

          document.querySelector('#available-balance').textContent = formatTZS(data.wallet.availableBalance);
          document.querySelector('#ledger-balance').textContent = formatTZS(data.wallet.ledgerBalance);
          document.querySelector('#daily-limit').textContent = formatTZS(data.wallet.dailyLimit);
          document.querySelector('#wallet-status').textContent = 'Wallet ready';
          const ledgerList = document.querySelector('#ledger-list');
          ledgerList.replaceChildren(...data.transactions.map((tx) => {
            const row = document.createElement('div');
            const details = document.createElement('div');
            const counterparty = document.createElement('strong');
            const status = document.createElement('div');
            const amount = document.createElement('span');

            row.className = 'ledger-row';
            status.className = 'status';
            amount.className = 'amount';
            counterparty.textContent = tx.counterparty;
            status.textContent = tx.status;
            amount.textContent = formatTZS(tx.amount);

            details.append(counterparty, status);
            row.append(details, amount);
            return row;
          }));
        }

        document.querySelector('#theme-toggle').addEventListener('click', () => {
          const root = document.documentElement;
          root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        });

        document.querySelector('#auth-demo').addEventListener('click', async () => {
          const response = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'demo@africode.dev', password: 'sandbox-pass' })
          });
          const data = await response.json();
          setNotice(data.ok ? 'Authenticated demo user with ' + data.user.kycStatus + ' KYC.' : data.error, data.ok ? 'success' : 'error');
        });

        document.querySelector('#transfer-form').addEventListener('submit', async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const response = await fetch('/api/transfer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              recipient: form.get('recipient'),
              amount: Number(form.get('amount')),
              currency: 'TZS'
            })
          });
          const data = await response.json();
          setNotice(data.ok ? 'Transfer ' + data.transfer.id + ' is ' + data.transfer.status + '.' : data.error, data.ok ? 'success' : 'error');
        });

        document.querySelector('#webhook-demo').addEventListener('click', async () => {
          const response = await fetch('/api/webhooks/payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-africode-signature': 'whsec_mock_africode_fintech'
            },
            body: JSON.stringify({ type: 'payment.succeeded', transactionId: 'txn_demo' })
          });
          const data = await response.json();
          setNotice(data.ok ? 'Webhook accepted for ' + data.transactionId + '.' : data.error, data.ok ? 'success' : 'error');
        });

        loadWallet().catch(() => setNotice('Wallet API is unavailable.', 'error'));
      </script>
    `
  });
}
