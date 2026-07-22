import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Dashboard Starter' };
}

export default function App({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Dashboard Starter',
    children: html`
      <main>
        <h1>Dashboard starter ready</h1>
        <p>Use this template for admin panels, analytics, and internal tools.</p>
      </main>
    `
  });
}
