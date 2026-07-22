/**
 * AfriCode Code Block
 *
 * Syntax-highlighted code block wrapper (lightweight).
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriCodeBlock extends AfriCodeComponent {
  constructor(){ super(); this.render(); }
  render(){ this.shadowRoot.innerHTML = html`
    <style>
      pre{background:#0f172a;color:#e6eef8;padding:12px;border-radius:8px;overflow:auto}
    </style>
    <pre><code><slot></slot></code></pre>
  ` }
}

registerComponent('af-code-block', AfriCodeBlock);
export default AfriCodeBlock;
