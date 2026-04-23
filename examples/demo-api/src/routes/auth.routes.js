/**
 * Demo API — Auth Routes
 */
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';
import * as authService from '../services/auth.service.js';
import { logAction } from '../services/audit.service.js';
import { getClientIP } from '../middleware/auth.js';

export async function login(req) {
    const body = await req.json();
    const validated = loginSchema.parse(body);

    const user = authService.findUserByEmail(validated.email);
    if (!user) {
        return new Response(JSON.stringify({ error: { code: 'AUTH_FAILED', message: 'Invalid credentials' } }), {
            status: 401, headers: { 'Content-Type': 'application/json' },
        });
    }

    const valid = await authService.verifyPassword(validated.password, user.password_hash);
    if (!valid) {
        return new Response(JSON.stringify({ error: { code: 'AUTH_FAILED', message: 'Invalid credentials' } }), {
            status: 401, headers: { 'Content-Type': 'application/json' },
        });
    }

    const sessionId = authService.createSession(user.id);
    logAction({ user_id: user.id, action: 'LOGIN', resource: 'session', ip_address: getClientIP(req) });

    return new Response(JSON.stringify({
        user: { id: user.id, email: user.email, username: user.username, role: user.role },
    }), {
        status: 200,
        headers: {
            'Content-Type': 'application/json',
            'Set-Cookie': `session_id=${sessionId}; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict`,
        },
    });
}

export async function register(req) {
    const body = await req.json();
    const validated = registerSchema.parse(body);

    if (authService.findUserByEmail(validated.email)) {
        return new Response(JSON.stringify({ error: { code: 'CONFLICT', message: 'Email already registered' } }), {
            status: 409, headers: { 'Content-Type': 'application/json' },
        });
    }
    if (authService.findUserByUsername(validated.username)) {
        return new Response(JSON.stringify({ error: { code: 'CONFLICT', message: 'Username already taken' } }), {
            status: 409, headers: { 'Content-Type': 'application/json' },
        });
    }

    const password_hash = await authService.hashPassword(validated.password);
    const userId = authService.createUser({
        email: validated.email,
        username: validated.username,
        password_hash,
        full_name: validated.full_name,
    });

    const sessionId = authService.createSession(userId);
    logAction({ user_id: userId, action: 'REGISTER', resource: 'user', resource_id: userId, ip_address: getClientIP(req) });

    return new Response(JSON.stringify({
        user: { id: userId, email: validated.email, username: validated.username },
    }), {
        status: 201,
        headers: {
            'Content-Type': 'application/json',
            'Set-Cookie': `session_id=${sessionId}; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict`,
        },
    });
}
