/**
 * AfriCode Authentication System
 * Session-based auth with SQLite storage
 */

import { User, Session } from '../db.js';

/**
 * Hash a password using Bun's built-in crypto
 */
export async function hashPassword(password) {
    return await Bun.password.hash(password, {
        algorithm: 'argon2id',
        memoryCost: 65536, // 64 MB
        timeCost: 3,
    });
}

/**
 * Verify a password against its hash
 */
export async function verifyPassword(password, hash) {
    return await Bun.password.verify(password, hash);
}

/**
 * Generate a secure session ID
 */
export function generateSessionId() {
    return crypto.randomUUID();
}

/**
 * Create a session that expires in 7 days
 */
export function createSessionExpiry() {
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

/**
 * Create a new session record for a user
 */
export function createSession(userId) {
    const sessionId = generateSessionId();
    const expiresAt = createSessionExpiry();

    Session.create({
        id: sessionId,
        user_id: userId,
        expires_at: expiresAt.toISOString()
    });

    return sessionId;
}

/**
 * Build a session cookie header string
 */
export function createSessionCookie(sessionId, secure = false) {
    return `session_id=${sessionId}; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict${secure ? '; Secure' : ''}`;
}

/**
 * Login user with email and password
 */
export async function login(email, password) {
    const user = User.findByEmail(email);
    if (!user) {
        return { error: 'Invalid credentials' };
    }

    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) {
        return { error: 'Invalid credentials' };
    }

    const sessionId = createSession(user.id);

    return {
        sessionId,
        user: {
            id: user.id,
            email: user.email,
            username: user.username,
            full_name: user.full_name
        }
    };
}

/**
 * Register a new user
 */
export async function register(userData) {
    const { email, username, password, full_name } = userData;

    // Check if user already exists
    if (User.findByEmail(email)) {
        return { error: 'Email already registered' };
    }

    if (User.findByUsername(username)) {
        return { error: 'Username already taken' };
    }

    try {
        const password_hash = await hashPassword(password);
        const userId = User.create({
            email,
            username,
            password_hash,
            full_name
        });

        const sessionId = createSession(userId);

        return {
            success: true,
            sessionId,
            user: {
                id: userId,
                email,
                username,
                full_name
            }
        };
    } catch (error) {
        console.error('Registration error:', error);
        return { error: 'Registration failed' };
    }
}

/**
 * Get user from session
 */
export async function getSessionUser(request) {
    const cookieHeader = request.headers.get('Cookie');
    if (!cookieHeader) {return null;}

    const match = cookieHeader.match(/session_id=([^;]+)/);
    if (!match) {return null;}

    const sessionId = match[1];
    const session = Session.findById(sessionId);

    return session ? {
        id: session.user_id,
        email: session.email,
        username: session.username
    } : null;
}

/**
 * Logout by deleting session
 */
export async function logout(request) {
    const cookieHeader = request.headers.get('Cookie');
    if (!cookieHeader) {return { success: true };}

    const match = cookieHeader.match(/session_id=([^;]+)/);
    if (!match) {return { success: true };}

    const sessionId = match[1];
    Session.delete(sessionId);

    return { success: true };
}

/**
 * Middleware to require authentication
 */
export async function requireAuth(request) {
    const user = await getSessionUser(request);
    if (!user) {
        return new Response(JSON.stringify({ error: 'Authentication required' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    }
    return user;
}
