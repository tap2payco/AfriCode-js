import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Fintech Starter' };
}

export default function HomePage({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Fintech Starter',
    children: html`
      <main class="app-shell">
        <af-navbar logo="AfriCode Fintech" theme="tanzania">
          <af-theme-toggle></af-theme-toggle>
          <af-button id="auth-demo" variant="primary" size="sm">Run auth check</af-button>
        </af-navbar>

        <af-alert id="notice" type="info">Ready to call the scaffolded API routes.</af-alert>

        <section class="grid">
          <div>
            <div class="metrics">
              <af-ui-stat
                id="available-balance"
                label="Available balance"
                value="Loading"
              ></af-ui-stat>
              <af-ui-stat id="ledger-balance" label="Ledger balance" value="Loading"></af-ui-stat>
              <af-ui-stat
                id="daily-limit"
                label="Daily limit"
                value="Loading"
                delta="AML guarded"
              ></af-ui-stat>
            </div>

            <af-card variant="outlined" theme="tanzania">
              <h2>Transaction ledger</h2>
              <div class="ledger-list" id="ledger-list"></div>
            </af-card>
          </div>

          <aside class="form-panel">
            <af-card variant="elevated">
              <h2>Transfer simulation</h2>
              <form class="form-grid" id="transfer-form">
                <af-input
                  name="recipient"
                  label="Recipient"
                  value="merchant_demo"
                  theme="tanzania"
                ></af-input>
                <af-input
                  name="amount"
                  type="number"
                  label="Amount (TZS)"
                  value="25000"
                  theme="tanzania"
                ></af-input>
                <af-button id="transfer-submit" variant="primary">Submit transfer</af-button>
              </form>
            </af-card>

            <af-card variant="elevated">
              <h2>Webhook verification</h2>
              <p>Posts a signed payload to the scaffolded webhook route.</p>
              <af-button id="webhook-demo" variant="secondary">Simulate payment webhook</af-button>
            </af-card>
          </aside>
        </section>
      </main>

      <script type="module">
        const formatTZS = (value) => 'TZS ' + Number(value || 0).toLocaleString('en-US');
        const notice = document.querySelector('#notice');

        function setNotice(message, type) {
          notice.setAttribute('type', type || 'info');
          notice.textContent = message;
        }

        async function loadWallet() {
          const response = await fetch('/api/wallet');
          const data = await response.json();

          // af-ui-stat is attribute-driven, so values are published as attributes
          // rather than written as markup.
          document
            .querySelector('#available-balance')
            .setAttribute('value', formatTZS(data.wallet.availableBalance));
          document
            .querySelector('#ledger-balance')
            .setAttribute('value', formatTZS(data.wallet.ledgerBalance));
          document
            .querySelector('#daily-limit')
            .setAttribute('value', formatTZS(data.wallet.dailyLimit));

          const ledgerList = document.querySelector('#ledger-list');
          ledgerList.replaceChildren(
            ...data.transactions.map((tx) => {
              const row = document.createElement('div');
              const details = document.createElement('div');
              const counterparty = document.createElement('strong');
              const status = document.createElement('af-badge');
              const amount = document.createElement('span');

              row.className = 'ledger-row';
              amount.className = 'amount';
              counterparty.textContent = tx.counterparty;
              status.setAttribute('size', 'sm');
              status.setAttribute('variant', tx.status === 'settled' ? 'success' : 'info');
              status.textContent = tx.status;
              amount.textContent = formatTZS(tx.amount);

              details.append(counterparty, status);
              row.append(details, amount);
              return row;
            })
          );
        }

        document.querySelector('#auth-demo').addEventListener('click', async () => {
          const response = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'demo@africode.dev', password: 'sandbox-pass' }),
          });
          const data = await response.json();
          setNotice(
            data.ok ? 'Authenticated demo user with ' + data.user.kycStatus + ' KYC.' : data.error,
            data.ok ? 'success' : 'error'
          );
        });

        // af-button renders its <button> inside a shadow root, so a click there
        // does not submit the surrounding form. Ask the form to submit itself.
        document.querySelector('#transfer-submit').addEventListener('click', () => {
          document.querySelector('#transfer-form').requestSubmit();
        });

        document.querySelector('#transfer-form').addEventListener('submit', async (event) => {
          event.preventDefault();
          // af-input is form-associated, so its value reaches FormData under its
          // name attribute even though the real input lives in the shadow root.
          const form = new FormData(event.currentTarget);
          const response = await fetch('/api/transfer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              recipient: form.get('recipient'),
              amount: Number(form.get('amount')),
              currency: 'TZS',
            }),
          });
          const data = await response.json();
          setNotice(
            data.ok
              ? 'Transfer ' + data.transfer.id + ' is ' + data.transfer.status + '.'
              : data.error,
            data.ok ? 'success' : 'error'
          );
        });

        document.querySelector('#webhook-demo').addEventListener('click', async () => {
          const response = await fetch('/api/webhooks/payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-africode-signature': 'whsec_mock_africode_fintech',
            },
            body: JSON.stringify({ type: 'payment.succeeded', transactionId: 'txn_demo' }),
          });
          const data = await response.json();
          setNotice(
            data.ok ? 'Webhook accepted for ' + data.transactionId + '.' : data.error,
            data.ok ? 'success' : 'error'
          );
        });

        loadWallet().catch(() => setNotice('Wallet API is unavailable.', 'error'));
      </script>
    `,
  });
}
