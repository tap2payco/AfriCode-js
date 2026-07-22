import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Website Starter' };
}

export default function App({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Website Starter',
    children: html`
      <main>
        <h1>Website starter ready</h1>
        <p>Use this template for marketing sites, content pages, and product launches.</p>
      </main>
    `
  });
}
