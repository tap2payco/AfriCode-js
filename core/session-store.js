/**
 * Server-side session state store for AfriCode.
 *
 * @module core/session-store
 */

class SessionStore {
  constructor() {
    this.sessions = new Map();
  }

  ensure(sessionId) {
    if (!this.sessions.has(sessionId)) {
      this.sessions.set(sessionId, {
        data: {
          counter: { value: 0 }
        },
        meta: {
          createdAt: new Date(),
          lastSeenAt: new Date()
        }
      });
    }

    return this.sessions.get(sessionId);
  }

  touch(sessionId) {
    const session = this.ensure(sessionId);
    session.meta.lastSeenAt = new Date();
    return session;
  }

  has(sessionId) {
    return this.sessions.has(sessionId);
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
