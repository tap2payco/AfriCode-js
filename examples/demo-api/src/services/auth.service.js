/**
 * Demo API — Auth Service
 * Handles password hashing, session lifecycle, and credential verification.
 */
import { get, run } from '../db/client.js';
import { appConfig } from '../config/app.config.js';

export async function hashPassword(password) {
    return await Bun.password.hash(password, { algorithm: 'argon2id', memoryCost: 65536, timeCost: 3 });
}

export async function verifyPassword(password, hash) {
    return await Bun.password.verify(password, hash);
}

export function createSession(userId) {
    const id = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + appConfig.auth.sessionExpiryHours * 60 * 60 * 1000).toISOString();
    run('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)', [id, userId, expiresAt]);
    return id;
}

export function findSessionUser(sessionId) {
    return get(`
        SELECT s.user_id, u.email, u.username, u.role, u.full_name
        FROM sessions s JOIN users u ON s.user_id = u.id
        WHERE s.id = ? AND s.expires_at > datetime('now')
    `, [sessionId]);
}

export function deleteSession(sessionId) {
    run('DELETE FROM sessions WHERE id = ?', [sessionId]);
}

export function findUserByEmail(email) {
    return get('SELECT * FROM users WHERE email = ?', [email]);
}

export function findUserByUsername(username) {
    return get('SELECT * FROM users WHERE username = ?', [username]);
}

export function createUser({ email, username, password_hash, full_name }) {
    const result = run(
        'INSERT INTO users (email, username, password_hash, full_name) VALUES (?, ?, ?, ?)',
        [email, username, password_hash, full_name || null]
    );
    return result.lastInsertRowid;
}
