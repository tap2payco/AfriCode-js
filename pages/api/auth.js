
import { login, register, getSessionUser, logout, createSessionCookie } from '../../core/server/auth.js';
import { Validation, schemas } from '../../core/validation.js';

function buildCookie(request, sessionId) {
    const secure = new URL(request.url).protocol === 'https:';
    return createSessionCookie(sessionId, secure);
}

async function parseJsonBody(request) {
    try {
        return await request.json();
    } catch (error) {
        return null;
    }
}

export async function POST(request) {
    try {
        console.log('Auth API called');
        const body = await parseJsonBody(request);
        if (!body) {
            return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const validationResult = Validation.validate(schemas.auth.action, body);
        if (!validationResult.success) {
            return new Response(JSON.stringify({ error: 'Invalid request', details: validationResult.errors }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        console.log('Request body:', validationResult.data);
        const { action, email, username, password, full_name } = validationResult.data;

        if (action === 'register') {
            const result = await register({ email, username, password, full_name });
            if (result.error) {
                return new Response(JSON.stringify(result), {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            const { sessionId, ...payload } = result;
            return new Response(JSON.stringify(payload), {
                headers: {
                    'Set-Cookie': buildCookie(request, sessionId),
                    'Content-Type': 'application/json'
                }
            });
        }

        if (action === 'login') {
            const result = await login(email, password);
            if (result.error) {
                return new Response(JSON.stringify(result), {
                    status: 401,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            // Set session cookie
            return new Response(JSON.stringify({
                success: true,
                user: result.user
            }), {
                headers: {
                    'Set-Cookie': buildCookie(request, result.sessionId),
                    'Content-Type': 'application/json'
                }
            });
        }

        if (action === 'logout') {
            const result = await logout(request);
            return new Response(JSON.stringify(result), {
                headers: {
                    'Set-Cookie': 'session_id=; HttpOnly; Path=/; Max-Age=0',
                    'Content-Type': 'application/json'
                }
            });
        }

        return new Response(JSON.stringify({ error: 'Invalid action' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Auth API error:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function GET(request) {
    try {
        const user = await getSessionUser(request);
        return new Response(JSON.stringify({ user }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Auth GET error:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
