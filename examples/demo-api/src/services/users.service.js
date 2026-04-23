/**
 * Demo API — Users Service
 */
import { query, get, run } from '../db/client.js';

export function listUsers(limit = 50) {
    return query('SELECT id, email, username, full_name, role, created_at FROM users ORDER BY created_at DESC LIMIT ?', [limit]);
}

export function findUserById(id) {
    return get('SELECT id, email, username, full_name, role, created_at, updated_at FROM users WHERE id = ?', [id]);
}

export function updateUser(id, updates) {
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map(f => `${f} = ?`).join(', ');
    run(`UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [...values, id]);
    return findUserById(id);
}
