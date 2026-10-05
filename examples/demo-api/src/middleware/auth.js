/**
 * Demo API — Auth Middleware
 * Extracts and validates session from cookie header.
 */
import { findSessionUser } from '../services/auth.service.js';

export function getClientIP(req) {
    return req.headers.get('X-Forwarded-For')?.split(',')[0]?.trim()
        || req.headers.get('X-Real-IP')
        || 'unknown';
}

export async function requireAuth(req) {
    const cookieHeader = req.headers.get('Cookie');
    if (!cookieHeader) {return null;}

    const match = cookieHeader.match(/session_id=([^;]+)/);
    if (!match) {return null;}

    return findSessionUser(match[1]);
}
