/**
 * AfriCode accounts: login, sessions, two-factor, roles and permissions, on
 * SQLite or PostgreSQL.
 *
 *   import { requirePermission } from '@africode/core/core/server/auth.js';
 *
 *   export async function POST(context) {
 *     const user = await requirePermission(context, 'invoices:approve');
 *     ...
 *   }
 *
 * @module core/server/auth
 */
import { can } from './auth/roles.js';
import { endSession, getSession } from './auth/sessions.js';
import { AuthError } from './auth/settings.js';

export { audit, readAudit } from './auth/attempts.js';
export {
  changePassword,
  clearMfa,
  completeLogin,
  createResetLink,
  createUser,
  disableUser,
  enableUser,
  findUser,
  login,
  register,
  requestPasswordReset,
  resetPassword,
} from './auth/accounts.js';
export {
  addPasskey,
  confirmWithPasskey,
  listPasskeys,
  loginWithPasskey,
  newPasskeyOptions,
  passkeyConfirmOptions,
  passkeyLoginOptions,
  removePasskey,
  setPasskeyOnly,
} from './auth/passkeys.js';
export { hashPassword, verifyPassword } from './auth/passwords.js';
export { assignRole, can, defineRole, removeRole } from './auth/roles.js';
export {
  clearSessionCookie,
  createSessionCookie,
  endAllSessions,
  getSession,
  listSessions,
  startSession,
} from './auth/sessions.js';
export { AuthError, configureAuth } from './auth/settings.js';

/**
 * The logged-in user, or null. Takes a route's context or a Request.
 */
export async function getSessionUser(context) {
  return (await getSession(context))?.user ?? null;
}

/**
 * The logged-in user. Throws otherwise, and the server answers 401 or 403, so
 * a route that forgets to check the result is still protected.
 *
 * @param {object} context
 * @param {{ mfa?: boolean, passkey?: boolean, recentMinutes?: number }} [options]
 *   mfa: the person must have used two-factor, or a passkey, for this login.
 *   passkey: they must have used a passkey, which cannot be phished.
 *   recentMinutes: they must have entered their password, or used a passkey,
 *   this recently (POST /api/auth/confirm), for payments and other sensitive
 *   actions. With `passkey`, only the passkey counts.
 */
export async function requireUser(context, { mfa = false, passkey = false, recentMinutes } = {}) {
  const session = await getSession(context);
  if (!session) {
    throw new AuthError('Authentication required', 'NOT_AUTHENTICATED', 401);
  }
  if (mfa && !session.mfa) {
    throw new AuthError('Two-factor login is required', 'MFA_REQUIRED', 403);
  }
  const oldest = recentMinutes === undefined ? 0 : Date.now() - recentMinutes * 60_000;
  if (passkey && (session.passkeyAt === null || session.passkeyAt < oldest)) {
    throw new AuthError('Use your passkey to continue', 'PASSKEY_REQUIRED', 403);
  }
  if (recentMinutes !== undefined && session.passwordAt < oldest) {
    throw new AuthError('Enter your password again', 'PASSWORD_REQUIRED', 403);
  }
  return session.user;
}

/** Like requireUser, and the user must hold `permission`. */
export async function requirePermission(context, permission, options) {
  const user = await requireUser(context, options);
  if (!can(user, permission)) {
    throw new AuthError('You are not allowed to do this', 'FORBIDDEN', 403);
  }
  return user;
}

/** Log out the session a request carries. */
export async function logout(context) {
  await endSession(context);
  return { success: true };
}

/**
 * The logged-in user, or a 401 Response to return. Prefer requireUser(), which
 * protects the route even when its result is not checked.
 */
export async function requireAuth(context) {
  return (
    (await getSessionUser(context)) ??
    new AuthError('Authentication required', 'NOT_AUTHENTICATED', 401).toResponse()
  );
}
