/**
 * Demo API — Audit Service
 * Records all significant actions for traceability.
 */
import { query, run } from '../db/client.js';

export function logAction({ user_id, action, resource, resource_id, details, ip_address }) {
    run(
        'INSERT INTO audit_logs (user_id, action, resource, resource_id, details, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
        [user_id || null, action, resource, resource_id || null, details || null, ip_address || null]
    );
}

export function getAuditLogs(limit = 100) {
    return query(`
        SELECT al.*, u.username
        FROM audit_logs al LEFT JOIN users u ON al.user_id = u.id
        ORDER BY al.created_at DESC LIMIT ?
    `, [limit]);
}
