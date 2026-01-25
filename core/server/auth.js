/**
 * AfriCode Authentication Middleware
 * Handles session validation, login, and registration.
 */

import db, { query } from './db.js';

export async function login(email, password) {
    const user = query.getUserByEmail(email);
    if (!user) return { error: 'Invalid credentials' };

    const isValid = await Bun.password.verify(password, user.password_hash);
    if (!isValid) return { error: 'Invalid credentials' };

    const sessionId = crypto.randomUUID();
    // Expires in 7 days
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    query.createSession(sessionId, user.id, expiresAt);

    return { sessionId, user: { id: user.id, email: user.email } };
}

export async function register(email, password) {
    if (query.getUserByEmail(email)) {
        return { error: 'User already exists' };
    }

    const hash = await Bun.password.hash(password);
    try {
        query.createUser(email, hash);
        return { success: true };
    } catch (e) {
        return { error: 'Registration failed' };
    }
}

export async function getSessionUser(req) {
    const cookieHeader = req.headers.get('Cookie');
    if (!cookieHeader) return null;

    const match = cookieHeader.match(/session_id=([^;]+)/);
    if (!match) return null;

    const sessionId = match[1];
    const session = query.getSession(sessionId);

    if (!session) return null;

    // Check expiry
    if (new Date(session.expires_at) < new Date()) {
        query.deleteSession(sessionId);
        return null;
    }

    return session;
}
