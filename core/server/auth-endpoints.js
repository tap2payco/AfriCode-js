/**
 * AfriCode Authentication Endpoints, under /api/auth/. On when `auth.endpoints`
 * is true in africode.config.js. Requests and responses are JSON.
 *
 *   POST   register         { email, username, password, full_name }
 *   POST   login            { email, password } → user, or { mfaRequired, challenge }
 *   POST   login/verify     { challenge, code }
 *   POST   logout
 *   POST   logout-all       log out every device
 *   GET    me
 *   POST   refresh          swap the session for a new one
 *   POST   confirm          { password }, before a sensitive action
 *   POST   password         { current_password, new_password }
 *   POST   password/forgot  { email }
 *   POST   password/reset   { token, password }
 *   POST   email/verify     { token }
 *   POST   email/resend     { email }
 *   GET    sessions
 *   DELETE sessions/:id
 *   POST   mfa/setup        { password } → { secret, url }
 *   POST   mfa/enable       { code } → { recovery_codes }
 *   POST   mfa/disable      { password, code }
 *
 * @module core/server/auth-endpoints
 */
import {
  changePassword,
  completeLogin,
  confirmPassword,
  disableMfa,
  enableMfa,
  login,
  markConfirmed,
  register,
  requestPasswordReset,
  resendVerification,
  resetPassword,
  setupMfa,
  verifyEmail,
} from './auth/accounts.js';
import { audit, clientOf, countAttempt } from './auth/attempts.js';
import {
  clearSessionCookie,
  createSessionCookie,
  endAllSessions,
  endSession,
  endSessionById,
  getSession,
  getSessionToken,
  listSessions,
  rotateSession,
} from './auth/sessions.js';
import { AuthError, authSettings, canSendEmail } from './auth/settings.js';

function reply(body, { status = 200, cookie } = {}) {
  const headers = new Headers({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  for (const value of [cookie].flat().filter(Boolean)) {
    headers.append('Set-Cookie', value);
  }
  return new Response(JSON.stringify({ success: true, ...body }), { status, headers });
}

// A plain HTML form on another site cannot send application/json
async function readBody(request) {
  const type = request.headers.get('Content-Type') ?? '';
  if (!/^application\/json\b/i.test(type)) {
    throw new AuthError('Send JSON', 'UNSUPPORTED_MEDIA_TYPE', 415);
  }
  let body = null;
  try {
    body = await request.json();
  } catch {
    // reported below
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new AuthError('Invalid JSON', 'INVALID_INPUT', 400);
  }
  return body;
}

async function currentSession(context) {
  const session = await getSession(context);
  if (!session) {
    throw new AuthError('Not authenticated', 'NOT_AUTHENTICATED', 401);
  }
  return session;
}

/** Give handlers a context, whether called by the server or with a bare Request. */
function endpoint(handler) {
  return async (requestOrContext) => {
    const context = requestOrContext.request
      ? requestOrContext
      : { request: requestOrContext, server: null };
    try {
      return await handler(context, context.request);
    } catch (error) {
      if (error instanceof AuthError) {
        return error.toResponse();
      }
      console.error('[Auth]', error);
      return new AuthError('Something went wrong', 'INTERNAL_ERROR', 500).toResponse();
    }
  };
}

function loggedIn(result, message, status) {
  return reply(
    { user: result.user, message },
    { status, cookie: [createSessionCookie(result.sessionId), result.deviceCookie] }
  );
}

export const handleRegister = endpoint(async (context, request) => {
  if (!authSettings().registration) {
    throw new AuthError('Sign-up is closed', 'REGISTRATION_CLOSED', 403);
  }
  const result = await register(await readBody(request), context);
  if (result.verificationRequired) {
    return reply(
      { verificationRequired: true, message: 'Check your email to finish signing up' },
      { status: 202 }
    );
  }
  return loggedIn(result, 'Account created successfully', 201);
});

export const handleLogin = endpoint(async (context, request) => {
  const { email, password } = await readBody(request);
  if (!email || !password) {
    throw new AuthError('Email and password required', 'INVALID_INPUT', 400);
  }
  const result = await login(email, password, context);
  if (result.mfaRequired) {
    return reply({ mfaRequired: true, challenge: result.challenge });
  }
  await endSession(context); // the session this browser had before, if any
  return loggedIn(result, 'Logged in successfully');
});

const handleLoginVerify = endpoint(async (context, request) => {
  const { challenge, code } = await readBody(request);
  const result = await completeLogin(challenge, code, context);
  await endSession(context);
  return loggedIn(result, 'Logged in successfully');
});

export const handleLogout = endpoint(async (context) => {
  await endSession(context);
  return reply({ message: 'Logged out successfully' }, { cookie: clearSessionCookie() });
});

const handleLogoutAll = endpoint(async (context) => {
  const session = await currentSession(context);
  await endAllSessions(session.user.id);
  await audit(context, 'logout.all', { userId: session.user.id });
  return reply({ message: 'Logged out everywhere' }, { cookie: clearSessionCookie() });
});

export const handleGetMe = endpoint(async (context) => {
  return reply({ user: (await currentSession(context)).user });
});

export const handleRefresh = endpoint(async (context) => {
  const session = await currentSession(context);
  const token = await rotateSession(session);
  if (!token) {
    throw new AuthError('Not authenticated', 'NOT_AUTHENTICATED', 401);
  }
  return reply(
    { user: session.user, message: 'Session refreshed' },
    {
      cookie: createSessionCookie(
        token,
        session.createdAt + authSettings().sessions.maxMs - Date.now()
      ),
    }
  );
});

const handleConfirm = endpoint(async (context, request) => {
  const session = await currentSession(context);
  const { password } = await readBody(request);
  await confirmPassword(session.user.id, password, context);
  await markConfirmed(session);
  return reply({});
});

const handlePasswordChange = endpoint(async (context, request) => {
  const session = await currentSession(context);
  const { current_password, new_password } = await readBody(request);
  const token = await changePassword(session, current_password, new_password, context);
  return reply({ message: 'Password changed' }, { cookie: createSessionCookie(token) });
});

const handleForgot = endpoint(async (context, request) => {
  const { email } = await readBody(request);
  if (!canSendEmail()) {
    console.error('[Auth] Password reset needs auth.sendEmail in africode.config.js');
    throw new AuthError('Password reset is not available', 'EMAIL_NOT_CONFIGURED', 503);
  }
  const { network } = clientOf(context);
  if (network) {
    await countAttempt(`forgot:${network}`, authSettings().limits.register);
  }
  // Not awaited: a slower answer for real accounts would reveal them
  requestPasswordReset(email, context).catch((error) => console.error('[Auth]', error));
  return reply({ message: 'If that account exists, we have emailed it a link' });
});

const handleReset = endpoint(async (context, request) => {
  const { token, password } = await readBody(request);
  await resetPassword(token, password, context);
  return reply({ message: 'Password changed. Log in with it' }, { cookie: clearSessionCookie() });
});

const handleVerifyEmail = endpoint(async (context, request) => {
  await verifyEmail((await readBody(request)).token, context);
  return reply({ message: 'Email confirmed' });
});

const handleResend = endpoint(async (context, request) => {
  const { email } = await readBody(request);
  resendVerification(email, context).catch((error) => {
    if (!(error instanceof AuthError)) {
      console.error('[Auth]', error);
    }
  });
  return reply({ message: 'If that account needs confirming, we have emailed it a link' });
});

const handleSessions = endpoint(async (context) => {
  const session = await currentSession(context);
  return reply({ sessions: await listSessions(session.user.id, session.id) });
});

const handleEndSession = endpoint(async (context) => {
  const session = await currentSession(context);
  const id = new URL(context.request.url).pathname.split('/').pop();
  if (!(await endSessionById(session.user.id, id))) {
    throw new AuthError('No such session', 'NOT_FOUND', 404);
  }
  return reply({ message: 'Logged out' });
});

const handleMfaSetup = endpoint(async (context, request) => {
  const session = await currentSession(context);
  const { password } = await readBody(request);
  return reply(await setupMfa(session.user.id, password, context));
});

const handleMfaEnable = endpoint(async (context, request) => {
  const session = await currentSession(context);
  const { code } = await readBody(request);
  return reply({ recovery_codes: await enableMfa(session, code, context) });
});

const handleMfaDisable = endpoint(async (context, request) => {
  const session = await currentSession(context);
  const { password, code } = await readBody(request);
  await disableMfa(session.user.id, password, code, context);
  return reply({ message: 'Two-factor login is off' });
});

const ROUTES = {
  'POST register': handleRegister,
  'POST login': handleLogin,
  'POST login/verify': handleLoginVerify,
  'POST logout': handleLogout,
  'POST logout-all': handleLogoutAll,
  'GET me': handleGetMe,
  'POST refresh': handleRefresh,
  'POST confirm': handleConfirm,
  'POST password': handlePasswordChange,
  'POST password/forgot': handleForgot,
  'POST password/reset': handleReset,
  'POST email/verify': handleVerifyEmail,
  'POST email/resend': handleResend,
  'GET sessions': handleSessions,
  'POST mfa/setup': handleMfaSetup,
  'POST mfa/enable': handleMfaEnable,
  'POST mfa/disable': handleMfaDisable,
};

/**
 * Answer a request to /api/auth/, or return null when there is no such endpoint.
 * @param {Request} request
 * @param {string} pathname
 * @param {import('bun').Server | null} [server] - gives the client's address
 */
export async function handleAuthRequest(request, pathname, server = null) {
  const path = pathname.replace(/^\/api\/auth\//, '');
  const handler =
    request.method === 'DELETE' && /^sessions\/[a-f0-9]{64}$/.test(path)
      ? handleEndSession
      : Object.hasOwn(ROUTES, `${request.method} ${path}`) && ROUTES[`${request.method} ${path}`];
  return handler ? handler({ request, server }) : null;
}

export { getSessionToken as getSessionFromRequest };
