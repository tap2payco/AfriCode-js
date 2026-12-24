/**
 * One endpoint for the demo site's login form: POST { action: 'login' |
 * 'register' | 'logout', ... } and GET for the current user. Applications can
 * use the built-in /api/auth/ endpoints directly (auth.endpoints: true).
 */
import { getSessionUser } from '../../core/server/auth.js';
import { handleLogin, handleLogout, handleRegister } from '../../core/server/auth-endpoints.js';

const ACTIONS = { login: handleLogin, register: handleRegister, logout: handleLogout };

export async function POST(context) {
  const request = context.request ?? context;
  const body = await request
    .clone()
    .json()
    .catch(() => null);
  const handler = Object.hasOwn(ACTIONS, body?.action) && ACTIONS[body.action];
  return handler
    ? handler({ request, server: context.server ?? null })
    : Response.json({ error: 'Invalid action' }, { status: 400 });
}

export async function GET(context) {
  return Response.json({ user: await getSessionUser(context) });
}
