// pages/nested.js
import { html } from '../core/html.js';

export default function Nested() {
  const inner = html`<span>Inner Safe</span>`;

  return html`
    <div>
      <h2>Nested Test</h2>
      ${inner}
    </div>
  `;
}