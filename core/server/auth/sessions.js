/**
 * Login sessions. The browser holds a random token; the database holds only
 * its hash, so a leaked database cannot be used to log in.
 *
 * @module core/server/auth/sessions
 */
import { clientOf } from './attempts.js';
import { hashToken, newToken } from './crypto.js';
import { permissionsOf } from './roles.js';
import { accountsDatabase } from './schema.js';
import { AuthError, authSettings, usesInsecureCookies } from './settings.js';

const SEEN_EVERY_MS = 60_000;

// The __Host- prefix makes browsers refuse a cookie set by a subdomain, which
// could otherwise plant an attacker's session.
const cookieName = (name) => (usesInsecureCookies() ? name : `__Host-${name}`);
const SESSION = 'session_id';
const DEVICE = 'known_device';
const DEVICE_MS = 180 * 24 * 60 * 60 * 1000;

function buildCookie(name, value, maxAgeMs) {
  const secure = usesInsecureCookies() ? '' : '; Secure';
  return `${cookieName(name)}=${value}; HttpOnly; Path=/; Max-Age=${Math.floor(maxAgeMs / 1000)}; SameSite=Strict${secure}`;
}

function readCookie(context, name) {
  const request = context?.request ?? context;
  const prefix = `${cookieName(name)}=`;
  const cookie = request?.headers
    ?.get('Cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return cookie?.slice(prefix.length) || null;
}

export function createSessionCookie(token, maxAgeMs = authSettings().sessions.maxMs) {
  return buildCookie(SESSION, token, maxAgeMs);
}

export function clearSessionCookie() {
  return createSessionCookie('', 0);
}

/** The session token a request carries, or null. */
export function getSessionToken(context) {
  return readCookie(context, SESSION);
}

/**
 * A browser that has logged in to this account before has its own login limit,
 * so that strangers guessing the password cannot lock the owner out of it. It
 * gives no access. Returns the device's id, or null.
 */
export async function knownDevice(userId, context) {
  const token = readCookie(context, DEVICE);
  if (!token) {
    return null;
  }
  const db = await accountsDatabase();
  const row = await db.get(
    'SELECT token_hash FROM auth_devices WHERE token_hash = ? AND user_id = ? AND last_used_at > ?',
    [hashToken(token), userId, Date.now() - DEVICE_MS]
  );
  return row?.token_hash ?? null;
}

/** Remember this browser for knownDevice(). Returns the cookie to set. */
export async function rememberDevice(userId, context) {
  const db = await accountsDatabase();
  const known = await knownDevice(userId, context);
  const token = known ? readCookie(context, DEVICE) : newToken();
  await db.run(
    `INSERT INTO auth_devices (token_hash, user_id, last_used_at) VALUES (?, ?, ?)
     ON CONFLICT (token_hash) DO UPDATE SET last_used_at = excluded.last_used_at`,
    [hashToken(token), userId, Date.now()]
  );
  return buildCookie(DEVICE, token, DEVICE_MS);
}

/** Start a session. Always a new token, so one planted before login is worthless. */
export async function startSession(
  userId,
  context,
  { mfa = false, passkeyAt = null, passwordAt = Date.now() } = {}
) {
  const db = await accountsDatabase();
  const token = newToken();
  const now = Date.now();
  const { ip, userAgent } = clientOf(context);
  await db.table('auth_sessions').insert({
    token_hash: hashToken(token),
    user_id: userId,
    created_at: now,
    last_seen_at: now,
    expires_at: now + authSettings().sessions.maxMs,
    password_at: passwordAt,
    passkey_at: passkeyAt,
    mfa: mfa ? 1 : 0,
    ip,
    user_agent: userAgent,
  });
  if (Math.random() < 0.02) {
    await db.run('DELETE FROM auth_sessions WHERE expires_at <= ?', [now]);
    await db.run('DELETE FROM auth_tokens WHERE expires_at <= ?', [now]);
    await db.run('DELETE FROM auth_devices WHERE last_used_at <= ?', [now - DEVICE_MS]);
  }
  return token;
}

/** The session and user behind a request, or null when not logged in. */
export async function getSession(context) {
  const token = getSessionToken(context);
  if (!token) {
    return null;
  }
  const db = await accountsDatabase();
  const id = hashToken(token);
  const row = await db.get(
    `SELECT s.created_at AS session_created_at, s.last_seen_at, s.expires_at, s.password_at, s.passkey_at, s.proved_at, s.mfa,
            u.id, u.email, u.username, u.full_name, u.created_at,
            a.email_verified_at, a.disabled_at, a.totp_enabled_at, a.passkey_only_at
     FROM auth_sessions s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN auth_security a ON a.user_id = u.id
     WHERE s.token_hash = ?`,
    [id]
  );
  if (!row) {
    return null;
  }
  const now = Date.now();
  const lastSeen = Number(row.last_seen_at);
  if (
    row.disabled_at !== null ||
    Number(row.expires_at) <= now ||
    lastSeen + authSettings().sessions.idleMs <= now
  ) {
    await db.run('DELETE FROM auth_sessions WHERE token_hash = ?', [id]);
    return null;
  }
  if (now - lastSeen > SEEN_EVERY_MS) {
    await db.run('UPDATE auth_sessions SET last_seen_at = ? WHERE token_hash = ?', [now, id]);
  }
  return {
    id,
    createdAt: Number(row.session_created_at),
    passwordAt: Number(row.password_at),
    passkeyAt: row.passkey_at === null ? null : Number(row.passkey_at),
    provedAt: row.proved_at === null ? null : Number(row.proved_at),
    mfa: Boolean(row.mfa),
    user: await describeUser(row),
  };
}

/** What the application and the browser may know about a user. */
export async function describeUser(row) {
  return {
    id: row.id,
    email: row.email,
    username: row.username,
    full_name: row.full_name,
    created_at: row.created_at,
    email_verified: (row.email_verified_at ?? null) !== null,
    mfa_enabled: (row.totp_enabled_at ?? null) !== null,
    passkey_only: (row.passkey_only_at ?? null) !== null,
    ...(await permissionsOf(row.id)),
  };
}

/**
 * Update a session inside a transaction. Fails if it was ended a moment ago,
 * and keeps it from ending until the transaction does.
 */
export async function holdSession(session, fields = {}) {
  const db = await accountsDatabase();
  const changes = await db
    .table('auth_sessions')
    .where('token_hash', session.id)
    .update({ last_seen_at: Date.now(), ...fields });
  if (changes !== 1) {
    throw new AuthError('Log in again', 'NOT_AUTHENTICATED', 401);
  }
}

/** Swap the token of a live session for a new one. */
export async function rotateSession(session) {
  const db = await accountsDatabase();
  const token = newToken();
  const { changes } = await db.run('UPDATE auth_sessions SET token_hash = ? WHERE token_hash = ?', [
    hashToken(token),
    session.id,
  ]);
  return changes === 1 ? token : null;
}

export async function endSession(context) {
  const token = getSessionToken(context);
  if (token) {
    const db = await accountsDatabase();
    await db.run('DELETE FROM auth_sessions WHERE token_hash = ?', [hashToken(token)]);
  }
}

/** End every session of a user, optionally keeping one. Returns how many ended. */
export async function endAllSessions(userId, { except = '' } = {}) {
  const db = await accountsDatabase();
  const { changes } = await db.run(
    'DELETE FROM auth_sessions WHERE user_id = ? AND token_hash <> ?',
    [userId, except]
  );
  return changes;
}

/** Where a user is logged in, for a "your devices" page. */
export async function listSessions(userId, currentId = null) {
  const db = await accountsDatabase();
  const rows = await db.query(
    `SELECT token_hash, created_at, last_seen_at, ip, user_agent FROM auth_sessions
     WHERE user_id = ? AND expires_at > ? AND last_seen_at > ? ORDER BY last_seen_at DESC`,
    [userId, Date.now(), Date.now() - authSettings().sessions.idleMs]
  );
  return rows.map((row) => ({
    id: row.token_hash,
    created_at: Number(row.created_at),
    last_seen_at: Number(row.last_seen_at),
    ip: row.ip,
    user_agent: row.user_agent,
    current: row.token_hash === currentId,
  }));
}

export async function endSessionById(userId, id) {
  const db = await accountsDatabase();
  const { changes } = await db.run(
    'DELETE FROM auth_sessions WHERE user_id = ? AND token_hash = ?',
    [userId, String(id)]
  );
  return changes === 1;
}
