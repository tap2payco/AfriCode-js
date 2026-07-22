/**
 * Session-aware action helpers for AfriCode.
 *
 * @module core/actions
 */

import { sessionStore } from './session-store.js';

export const actions = {
  incrementCounter(sessionId) {
    const session = sessionStore.get(sessionId);
    const current = session.counter?.value || 0;
    const nextValue = current + 1;
    sessionStore.set(sessionId, 'counter/value', nextValue);
    return nextValue;
  },

  resetCounter(sessionId) {
    sessionStore.set(sessionId, 'counter/value', 0);
    return 0;
  },

  getCounter(sessionId) {
    const session = sessionStore.get(sessionId);
    return session.counter?.value || 0;
  }
};
