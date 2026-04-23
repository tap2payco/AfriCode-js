/**
 * Demo API — Audit Routes
 */
import { getAuditLogs } from '../services/audit.service.js';
import { requireAuth } from '../middleware/auth.js';

export async function logs(req) {
    const user = await requireAuth(req);
    if (!user) {
        return new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }), {
            status: 401, headers: { 'Content-Type': 'application/json' },
        });
    }

    // Only admins can view full audit trail
    if (user.role !== 'admin') {
        return new Response(JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Admin access required' } }), {
            status: 403, headers: { 'Content-Type': 'application/json' },
        });
    }

    const entries = getAuditLogs();
    return new Response(JSON.stringify({ data: entries }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
    });
}
