/**
 * AfriCode Database Layer
 * Zero-config SQLite integration powered by Bun
 */

import { Database } from "bun:sqlite";

// Auto-create db file
const db = new Database("africode.sqlite", { create: true });

// Initialize Schema
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password_hash TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.run(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    expires_at DATETIME,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

export default db;

// Helper query function
export const query = {
    getUserByEmail: (email) => db.query("SELECT * FROM users WHERE email = ?").get(email),
    createUser: (email, hash) => db.run("INSERT INTO users (email, password_hash) VALUES (?, ?)", [email, hash]),
    createSession: (sid, uid, exp) => db.run("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)", [sid, uid, exp]),
    getSession: (sid) => db.query("SELECT * FROM sessions WHERE id = ?").get(sid),
    deleteSession: (sid) => db.run("DELETE FROM sessions WHERE id = ?", [sid])
};
