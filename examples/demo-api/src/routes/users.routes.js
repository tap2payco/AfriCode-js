/**
 * Demo API — Users Routes
 */
import * as usersService from '../services/users.service.js';
import { requireAuth } from '../middleware/auth.js';

export async function list(req) {
    const user = await requireAuth(req);
    if (!user) {
        return new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }), {
            status: 401, headers: { 'Content-Type': 'application/json' },
        });
    }

    const users = usersService.listUsers();
    return new Response(JSON.stringify({ data: users }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
    });
}

export async function getById(req, params) {
    const user = await requireAuth(req);
    if (!user) {
        return new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }), {
            status: 401, headers: { 'Content-Type': 'application/json' },
        });
    }

    const found = usersService.findUserById(Number(params.id));
    if (!found) {
        return new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'User not found' } }), {
            status: 404, headers: { 'Content-Type': 'application/json' },
        });
    }

    return new Response(JSON.stringify({ data: found }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
    });
}
