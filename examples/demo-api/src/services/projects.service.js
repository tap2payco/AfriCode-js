/**
 * Demo API — Projects Service
 */
import { query, get, run } from '../db/client.js';

export function createProject({ name, description, owner_id, repository_url, tags }) {
    const result = run(
        'INSERT INTO projects (name, description, owner_id, repository_url, tags) VALUES (?, ?, ?, ?, ?)',
        [name, description || null, owner_id, repository_url || null, JSON.stringify(tags || [])]
    );
    return findProjectById(result.lastInsertRowid);
}

export function listProjects(limit = 50) {
    return query(`
        SELECT p.*, u.username AS owner_username
        FROM projects p JOIN users u ON p.owner_id = u.id
        ORDER BY p.created_at DESC LIMIT ?
    `, [limit]);
}

export function findProjectById(id) {
    return get(`
        SELECT p.*, u.username AS owner_username
        FROM projects p JOIN users u ON p.owner_id = u.id
        WHERE p.id = ?
    `, [id]);
}
