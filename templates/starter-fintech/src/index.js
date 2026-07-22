import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Fintech Starter' };
}

export default function App({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Fintech Starter',
    children: html`
      <main>
        <h1>Fintech starter ready</h1>
        <p>Use this template for wallets, payments, KYC, and merchant flows.</p>
      </main>
    `
  });
}
