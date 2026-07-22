// pages/escape.js
import { html } from '../core/html.js';

export default function Escape() {
  const unsafe = "<script>alert('xss')</script>";

  return html`
    <h2>Escaping Test</h2>
    <p>${unsafe}</p>
  `;
}