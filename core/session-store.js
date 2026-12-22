/**
 * Server-side session state store for AfriCode.
 *
 * Sessions live in memory, so they are bounded: a session idle for longer than
 * `idleTimeoutMs` is dropped, and once `maxSessions` is reached the least
 * recently seen session is evicted. Without these limits every new visitor
 * would grow the process's memory for as long as it runs.
 *
 * @module core/session-store
 */

const DEFAULT_IDLE_TIMEOUT_MS = 24 * 60 * 60 * 1000;
const DEFAULT_MAX_SESSIONS = 10000;
const SWEEP_INTERVAL_MS = 60 * 1000;

export class SessionStore {
  /**
   * @param {{ idleTimeoutMs?: number, maxSessions?: number, now?: () => number }} [options]
   */
  constructor(options = {}) {
    this.sessions = new Map();
    this.idleTimeoutMs = options.idleTimeoutMs ?? DEFAULT_IDLE_TIMEOUT_MS;
    this.maxSessions = options.maxSessions ?? DEFAULT_MAX_SESSIONS;
    this.now = options.now ?? Date.now;
    this.lastSweepAt = this.now();
  }

  isExpired(session) {
    return this.now() - session.meta.lastSeenAt.getTime() > this.idleTimeoutMs;
  }

  /** Drop every session that has been idle past the timeout. */
  sweep() {
    this.lastSweepAt = this.now();
    for (const [id, session] of this.sessions) {
      if (this.isExpired(session)) {
        this.sessions.delete(id);
      }
    }
  }

  ensure(sessionId) {
    if (this.now() - this.lastSweepAt > SWEEP_INTERVAL_MS) {
      this.sweep();
    }

    const existing = this.sessions.get(sessionId);
    if (existing && !this.isExpired(existing)) {
      return existing;
    }

    // Map iteration order is insertion order and touch() re-inserts, so the
    // first key is always the least recently seen session.
    while (this.sessions.size >= this.maxSessions) {
      this.sessions.delete(this.sessions.keys().next().value);
    }

    const created = {
      data: {
        counter: { value: 0 },
      },
      meta: {
        createdAt: new Date(this.now()),
        lastSeenAt: new Date(this.now()),
      },
    };
    this.sessions.set(sessionId, created);
    return created;
  }

  touch(sessionId) {
    const session = this.ensure(sessionId);
    session.meta.lastSeenAt = new Date(this.now());
    this.sessions.delete(sessionId);
    this.sessions.set(sessionId, session);
    return session;
  }

  has(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return false;
    }
    if (this.isExpired(session)) {
      this.sessions.delete(sessionId);
      return false;
    }
    return true;
  }

  get(sessionId) {
    return this.touch(sessionId).data;
  }

  set(sessionId, path, value) {
    const session = this.get(sessionId);
    const keys = path.split('/');
    let obj = session;

    while (keys.length > 1) {
      const key = keys.shift();
      if (!obj[key] || typeof obj[key] !== 'object') {
        obj[key] = {};
      }
      obj = obj[key];
    }

    obj[keys[0]] = value;
    return value;
  }

  delete(sessionId) {
    return this.sessions.delete(sessionId);
  }

  clear() {
    this.sessions.clear();
  }
}

export const sessionStore = new SessionStore();
