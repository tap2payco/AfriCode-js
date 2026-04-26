/**
 * AfriCode App Entry Point
 *
 * This file exports your app. Modify as needed for your use case:
 * - Server-side rendering: import Layout from core
 * - Static site: export your components here
 * - SPA: import and initialize your router here
 */

import { Layout } from './core/server/render.js';
import { html } from './core/html.js';

// Example: Simple HTML page export
export default function App() {
  return Layout({
    title: 'Welcome to AfriCode',
    children: html`
      <main>
        <h1>Welcome to AfriCode!</h1>
        <p>Your African-centric full-stack framework is ready.</p>
        <p><a href="/components">View Components</a> | <a href="/docs">Read Docs</a></p>
      </main>
    `,
  });
}
