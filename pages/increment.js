// pages/increment.js
import { html } from '../core/html.js';

export default function Increment({ sessionId, actions, state }) {
  const current = state.counter?.value || 0;
  actions.incrementCounter(sessionId);

  return html`
    <h1>Updated!</h1>
    <p>Counter is now ${current + 1}</p>
    <a href="/">Go back</a>
  `;
}
