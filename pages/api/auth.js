
import { login, register, getSessionUser } from '../../../core/server/auth.js';

export async function POST(req) {
    const body = await req.json();
    const { action, email, password } = body;

    if (action === 'register') {
        const result = await register(email, password);
        return new Response(JSON.stringify(result), { headers: { 'Content-Type': 'application/json' } });
    }

    if (action === 'login') {
        const result = await login(email, password);
        if (result.error) {
            return new Response(JSON.stringify(result), { status: 401 });
        }

        // Set Cookie
        return new Response(JSON.stringify({ success: true, user: result.user }), {
            headers: {
                'Set-Cookie': `session_id=${result.sessionId}; HttpOnly; Path=/; Max-Age=604800`,
                'Content-Type': 'application/json'
            }
        });
    }

    return new Response('Invalid Action', { status: 400 });
}

export async function GET(req) {
    const user = await getSessionUser(req);
    return new Response(JSON.stringify({ user: user || null }), {
        headers: { 'Content-Type': 'application/json' }
    });
}
