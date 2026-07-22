import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'Welcome to AfriCode' };
}

export default function App({ data }) {
  return Layout({
    title: data?.title || 'Welcome to AfriCode',
    children: html`
      <main>
        <h1>Welcome to AfriCode</h1>
        <p>Your African-centric full-stack framework is ready.</p>
        <p>Use the CLI to add pages and components, then edit this starter app.</p>
      </main>
    `
  });
}
