/**
 * Small user/session helpers over the project database (core/db.js).
 * Kept for code that imports this path; new code should use core/db.js.
 */
import db, { query as all, run, Session, User } from '../db.js';

export default db.native;

export const query = {
  getUserByEmail: (email) => all('SELECT * FROM users WHERE email = ?', [email])[0] ?? null,
  createUser: (email, hash) => {
    const id = User.create({ email, username: email, password_hash: hash });
    return { lastInsertRowid: id, changes: 1 };
  },
  createSession: (sid, uid, exp) => Session.create({ id: sid, user_id: uid, expires_at: exp }),
  getSession: (sid) => Session.findById(sid),
  deleteSession: (sid) => run('DELETE FROM sessions WHERE id = ?', [sid]),
};
