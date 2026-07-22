import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test';

import { A2UIProtocol } from '../../core/a2ui.js';
import { A2UISchemaManager } from '../../core/a2ui-schema-manager.js';
import { componentMap } from '../../components/index.js';
import { AfriAuthForm } from '../../components/auth-form.js';
import { AfriKycUpload } from '../../components/kyc-upload.js';
import { AfriWalletBalance } from '../../components/wallet-balance.js';
import { AfriTransactionLedger } from '../../components/transaction-ledger.js';

const smartTags = ['af-auth-form', 'af-kyc-upload', 'af-wallet-balance', 'af-transaction-ledger'];

describe('Smart Fintech Components', () => {
  let container;
  let originalFetch;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    document.body.removeChild(container);
    globalThis.fetch = originalFetch;
    mock.restore();
  });

  it('registers smart components in the public component map', async () => {
    for (const tag of smartTags) {
      expect(componentMap[tag]).toBeFunction();
      const mod = await componentMap[tag]();
      expect(Object.keys(mod).length).toBeGreaterThan(0);
    }
  });

  it('allows smart components through A2UI schema validation', async () => {
    const protocol = new A2UIProtocol();

    for (const tag of smartTags) {
      expect(await protocol.validateAgainstSchema({ tag })).toBe(true);
    }
  });

  it('discovers registerComponent tags in the schema manager', async () => {
    const manager = new A2UISchemaManager('./components');
    const schema = await manager.scanComponents();
    const tags = schema.components.map((component) => component.tagName);

    for (const tag of smartTags) {
      expect(tags).toContain(tag);
    }
  });

  it('submits af-auth-form with sanitized credentials and emits success', async () => {
    const calls = [];
    globalThis.fetch = mock(async (endpoint, options) => {
      calls.push({ endpoint, options });
      return new Response(JSON.stringify({
        ok: true,
        user: { email: 'demo@africode.dev', kycStatus: 'verified' }
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    });

    const form = new AfriAuthForm();
    form.setAttribute('endpoint', '/api/auth');
    container.appendChild(form);

    let eventDetail;
    form.addEventListener('af-auth-success', (event) => {
      eventDetail = event.detail;
    });

    form.shadowRoot.querySelector('input[name="email"]').value = '  demo@africode.dev  ';
    form.shadowRoot.querySelector('input[name="password"]').value = 'sandbox-pass';
    form.shadowRoot.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await Promise.resolve();
    await Promise.resolve();

    expect(calls[0].endpoint).toBe('/api/auth');
    expect(JSON.parse(calls[0].options.body)).toEqual({
      email: 'demo@africode.dev',
      password: 'sandbox-pass'
    });
    expect(eventDetail.user.kycStatus).toBe('verified');
    expect(form.shadowRoot.querySelector('.message').textContent).toBe('Authenticated.');
  });

  it('blocks invalid af-auth-form input before fetch', async () => {
    globalThis.fetch = mock(async () => new Response('{}'));

    const form = new AfriAuthForm();
    container.appendChild(form);

    let errorDetail;
    form.addEventListener('af-auth-error', (event) => {
      errorDetail = event.detail;
    });

    form.shadowRoot.querySelector('input[name="email"]').value = 'bad-email';
    form.shadowRoot.querySelector('input[name="password"]').value = 'short';
    form.shadowRoot.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await Promise.resolve();

    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(errorDetail.code).toBe('INVALID_INPUT');
    expect(form.shadowRoot.querySelector('.message').className).toContain('error');
  });

  it('renders af-wallet-balance from JSON without raw HTML injection', async () => {
    globalThis.fetch = mock(async () => new Response(JSON.stringify({
      ok: true,
      wallet: {
        currency: 'TZS',
        availableBalance: 1000,
        ledgerBalance: 1200,
        dailyLimit: 5000
      }
    }), {
      headers: { 'Content-Type': 'application/json' }
    }));

    const wallet = new AfriWalletBalance();
    container.appendChild(wallet);

    await Promise.resolve();
    await Promise.resolve();

    expect(wallet.shadowRoot.querySelector('.amount').textContent).toBe('TZS 1,000');
    expect(wallet.shadowRoot.innerHTML).not.toContain('<script>');
  });

  it('validates af-kyc-upload files before upload', async () => {
    globalThis.fetch = mock(async () => new Response('{}'));

    const upload = new AfriKycUpload();
    container.appendChild(upload);

    let errorDetail;
    upload.addEventListener('af-kyc-error', (event) => {
      errorDetail = event.detail;
    });

    upload.shadowRoot.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await Promise.resolve();

    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(errorDetail.code).toBe('FILE_REQUIRED');
    expect(upload.shadowRoot.querySelector('.message').className).toContain('error');
  });

  it('uploads valid af-kyc-upload documents as FormData', async () => {
    const calls = [];
    globalThis.fetch = mock(async (endpoint, options) => {
      calls.push({ endpoint, options });
      return new Response(JSON.stringify({ ok: true, reviewId: 'kyc_demo' }), {
        headers: { 'Content-Type': 'application/json' }
      });
    });

    const upload = new AfriKycUpload();
    upload.setAttribute('endpoint', '/api/kyc');
    container.appendChild(upload);

    let successDetail;
    upload.addEventListener('af-kyc-success', (event) => {
      successDetail = event.detail;
    });

    const input = upload.shadowRoot.querySelector('input[type="file"]');
    const file = new File(['demo'], 'identity.pdf', { type: 'application/pdf' });
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [file]
    });

    upload.shadowRoot.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await Promise.resolve();
    await Promise.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(calls[0].endpoint).toBe('/api/kyc');
    expect(calls[0].options.method).toBe('POST');
    expect(calls[0].options.body).toBeInstanceOf(FormData);
    expect(successDetail.reviewId).toBe('kyc_demo');
  });

  it('renders af-transaction-ledger rows with text content', async () => {
    globalThis.fetch = mock(async () => new Response(JSON.stringify({
      ok: true,
      transactions: [
        {
          id: 'txn_1',
          counterparty: '<script>alert(1)</script>',
          status: 'settled',
          amount: 2500,
          currency: 'TZS'
        }
      ]
    }), {
      headers: { 'Content-Type': 'application/json' }
    }));

    const ledger = new AfriTransactionLedger();
    container.appendChild(ledger);

    await Promise.resolve();
    await Promise.resolve();

    const row = ledger.shadowRoot.querySelector('.row');
    expect(row).toBeTruthy();
    expect(row.textContent).toContain('<script>alert(1)</script>');
    expect(ledger.shadowRoot.querySelector('script')).toBeNull();
  });
});
