import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'Welcome to AfriCode' };
}

export default function HomePage({ data }) {
  return Layout({
    title: data?.title || 'Welcome to AfriCode',
    children: html`
      <main>
        <h1>Welcome to AfriCode</h1>
        <p>Your African-centric full-stack framework is ready.</p>
      </main>
    `
  });
}
