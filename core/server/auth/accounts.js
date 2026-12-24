/**
 * Sign-up, login, two-factor, password reset and email verification.
 *
 * Failures are thrown as AuthError, whose message is safe to show.
 *
 * @module core/server/auth/accounts
 */
import { randomBytes } from 'node:crypto';

import { isUniqueViolation } from '../../sql.js';
import { audit, clearAttempts, clientOf, countAttempt, refundAttempt } from './attempts.js';
import {
  decrypt,
  encrypt,
  hashToken,
  matchTotp,
  newRecoveryCodes,
  newToken,
  normalizeRecoveryCode,
  toBase32,
} from './crypto.js';
import {
  checkNewPassword,
  hashPassword,
  isPlausible,
  verifyNothing,
  verifyPassword,
} from './passwords.js';
import { accountsDatabase } from './schema.js';
import {
  describeUser,
  endAllSessions,
  holdSession,
  knownDevice,
  rememberDevice,
  startSession,
} from './sessions.js';
import { AuthError, authSettings, canSendEmail, emailLink, sendEmail } from './settings.js';

const MINUTE = 60_000;
const TOKEN_LIFE = { mfa: 5 * MINUTE, reset: 30 * MINUTE, verify: 24 * 60 * MINUTE };

const ACCOUNT = `
  SELECT u.id, u.email, u.username, u.full_name, u.created_at, u.password_hash,
         a.email_verified_at, a.disabled_at, a.totp_secret, a.totp_enabled_at,
         a.passkey_only_at
  FROM users u LEFT JOIN auth_security a ON a.user_id = u.id`;

// PostgreSQL cannot store a NUL, and no email or name has control characters
const hasControlCharacters = (text) => /\p{Cc}/u.test(text);

function normalizeEmail(email) {
  const text = typeof email === 'string' ? email.trim().toLowerCase() : '';
  return hasControlCharacters(text) ? '' : text;
}

const isEmail = (email) =>
  email.length <= 254 && /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+$/.test(email);

// Accounts from before 7.0 may have capitals in their email
async function findByEmail(email) {
  const db = await accountsDatabase();
  return db.get(
    `${ACCOUNT} WHERE lower(u.email) = ?
     ORDER BY CASE WHEN u.email = ? THEN 0 ELSE 1 END, u.id LIMIT 1`,
    [email, email]
  );
}

export async function findById(id) {
  const db = await accountsDatabase();
  return db.get(`${ACCOUNT} WHERE u.id = ?`, [id]);
}

/**
 * Hold a user's row until the transaction ends, then read the account. Logins,
 * password changes and two-factor changes all do this, so that none of them
 * acts on something another has just changed.
 */
export async function lockAccount(id) {
  const db = await accountsDatabase();
  if (db.dialect === 'postgres') {
    // Separate from the read: a joined row would be the one from before the wait
    await db.query('SELECT id FROM users WHERE id = ? FOR UPDATE', [id]);
  }
  return findById(id);
}

/** Look a user up by email, for admin tools. */
export async function findUser(email) {
  const row = await findByEmail(normalizeEmail(email));
  return row ? { ...(await describeUser(row)), disabled: row.disabled_at !== null } : null;
}

export async function setSecurity(userId, fields) {
  const db = await accountsDatabase();
  await db.run('INSERT INTO auth_security (user_id) VALUES (?) ON CONFLICT DO NOTHING', [userId]);
  await db.table('auth_security').where('user_id', userId).update(fields);
}

// ── Single-use tokens ────────────────────────────────────────

async function issueToken(kind, userId) {
  const db = await accountsDatabase();
  const token = newToken();
  if (kind !== 'mfa') {
    // Only the newest link works
    await db.run('DELETE FROM auth_tokens WHERE user_id = ? AND kind = ?', [userId, kind]);
  }
  await db.table('auth_tokens').insert({
    token_hash: hashToken(token),
    kind,
    user_id: userId,
    expires_at: Date.now() + TOKEN_LIFE[kind],
  });
  return token;
}

async function peekToken(kind, token) {
  const db = await accountsDatabase();
  const row = await db.get(
    'SELECT user_id FROM auth_tokens WHERE token_hash = ? AND kind = ? AND expires_at > ?',
    [hashToken(token ?? ''), kind, Date.now()]
  );
  return row?.user_id ?? null;
}

// One statement, so two requests cannot both use the same token
async function takeToken(kind, token) {
  const db = await accountsDatabase();
  const row = await db.get(
    'DELETE FROM auth_tokens WHERE token_hash = ? AND kind = ? AND expires_at > ? RETURNING user_id',
    [hashToken(token ?? ''), kind, Date.now()]
  );
  return row?.user_id ?? null;
}

// ── Sign-up ──────────────────────────────────────────────────

/**
 * Create an account. Does not log in.
 * @returns {Promise<object>} the user
 */
export async function createUser({ email, username, password, full_name }) {
  const address = normalizeEmail(email);
  const bad = (message) => new AuthError(message, 'INVALID_INPUT', 400);
  if (!isEmail(address)) {
    throw bad('Invalid email');
  }
  const name = typeof username === 'string' ? username.trim() : '';
  if (name.length < 3 || name.length > 50) {
    throw bad('Username must be at least 3 characters and at most 50');
  }
  if (!/^[\p{L}\p{N}_.@-]+$/u.test(name)) {
    throw bad('Username may contain only letters, numbers and . _ - @');
  }
  const fullName = typeof full_name === 'string' ? full_name.trim() : '';
  if (!fullName || fullName.length > 200 || hasControlCharacters(fullName)) {
    throw bad('Full name is required, up to 200 characters');
  }
  await checkNewPassword(password, { email: address, username: name });
  const passwordHash = await hashPassword(password);

  if (await findByEmail(address)) {
    throw new AuthError('Email already registered', 'EMAIL_TAKEN', 409);
  }
  const db = await accountsDatabase();
  if (
    await db.get('SELECT 1 AS taken FROM users WHERE lower(username) = ?', [name.toLowerCase()])
  ) {
    throw new AuthError('Username already taken', 'USERNAME_TAKEN', 409);
  }
  try {
    const row = await db.table('users').insert({
      email: address,
      username: name,
      password_hash: passwordHash,
      full_name: fullName,
    });
    return await describeUser(row);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw (await findByEmail(address))
        ? new AuthError('Email already registered', 'EMAIL_TAKEN', 409)
        : new AuthError('Username already taken', 'USERNAME_TAKEN', 409);
    }
    throw error;
  }
}

/**
 * Sign a visitor up.
 * @returns {Promise<{ user: object, sessionId: string } | { verificationRequired: true }>}
 */
export async function register(details, context = null) {
  const { limits, requireVerifiedEmail } = authSettings();
  const { network } = clientOf(context);
  if (network) {
    await countAttempt(`register:${network}`, limits.register);
  }
  let user;
  try {
    user = await createUser(details ?? {});
  } catch (error) {
    if (requireVerifiedEmail && ['EMAIL_TAKEN', 'USERNAME_TAKEN'].includes(error.code)) {
      // Answer as if it were new, and tell the owner of the address instead.
      // Even a taken username would show whether an earlier sign-up was real.
      const address = normalizeEmail(details.email);
      await (error.code === 'EMAIL_TAKEN'
        ? emailExistingAccount(address)
        : emailUsernameTaken(address));
      return { verificationRequired: true };
    }
    throw error;
  }
  await audit(context, 'account.created', { userId: user.id });
  if (canSendEmail() && (requireVerifiedEmail || authSettings().sendEmail)) {
    await sendVerification(user);
  }
  if (requireVerifiedEmail) {
    return { verificationRequired: true };
  }
  return {
    success: true,
    user,
    sessionId: await startSession(user.id, context),
    deviceCookie: await rememberDevice(user.id, context),
  };
}

async function mayEmail(type, to) {
  try {
    await countAttempt(`email:${type}:${to}`, authSettings().limits.email);
    return true;
  } catch (error) {
    if (error instanceof AuthError) {
      return false;
    }
    throw error;
  }
}

async function emailExistingAccount(email) {
  const account = await findByEmail(email);
  if (account && (await mayEmail('account-exists', account.id))) {
    sendEmail({
      type: 'account-exists',
      to: account.email,
      subject: `You already have an ${authSettings().appName} account`,
      text: 'Someone tried to sign up with your email address. You already have an account, so nothing changed. If you forgot your password, use "Forgot password" to choose a new one.',
    });
  }
}

async function emailUsernameTaken(email) {
  if (await mayEmail('username-taken', email)) {
    sendEmail({
      type: 'username-taken',
      to: email,
      subject: `Choose another username for ${authSettings().appName}`,
      text: 'The username you chose is already taken, so your account was not created. Please sign up again with a different one. If you did not sign up, ignore this email.',
    });
  }
}

async function sendVerification(user) {
  if (!(await mayEmail('verify-email', user.id))) {
    return;
  }
  const url = emailLink(authSettings().pages.verifyEmail, await issueToken('verify', user.id));
  sendEmail({
    type: 'verify-email',
    to: user.email,
    url,
    subject: `Confirm your email for ${authSettings().appName}`,
    text: `Open this link to confirm your email address:\n\n${url}\n\nIt works once, for 24 hours. If you did not sign up, ignore this email.`,
  });
}

/** Send the verification link again. Says nothing about whether the account exists. */
export async function resendVerification(email, context = null) {
  await limitAddress('email', context);
  const account = await findByEmail(normalizeEmail(email));
  if (account && account.email_verified_at === null && account.disabled_at === null) {
    await sendVerification(account);
  }
}

export async function verifyEmail(token, context = null) {
  await limitAddress('token', context);
  const userId = await takeToken('verify', token);
  if (userId === null) {
    throw new AuthError('This link has expired or was already used', 'INVALID_TOKEN', 400);
  }
  await setSecurity(userId, { email_verified_at: Date.now() });
  await audit(context, 'email.verified', { userId });
}

async function limitAddress(purpose, context) {
  const { network } = clientOf(context);
  if (network) {
    await countAttempt(`${purpose}-address:${network}`, authSettings().limits.register);
  }
}

// ── Login ────────────────────────────────────────────────────

const invalid = () => new AuthError('Invalid credentials', 'INVALID_CREDENTIALS', 401);

/**
 * Check an email and password.
 *
 * @returns {Promise<{ user: object, sessionId: string, deviceCookie: string } | { mfaRequired: true, passkeyOnly: boolean, challenge: string }>}
 *   When mfaRequired, the person is not logged in until completeLogin(). When
 *   passkeyOnly, that takes a recovery code; a passkey needs no password at all.
 */
export async function login(email, password, context = null) {
  const { limits, requireVerifiedEmail } = authSettings();
  if (!isPlausible(password)) {
    // Before the lookup: these skip the slow check, which would show in the time
    throw invalid();
  }
  const address = normalizeEmail(email);
  const { network } = clientOf(context);
  const account = await findByEmail(address);
  const device = account && (await knownDevice(account.id, context));
  const blocked = (scope) => () =>
    audit(context, 'login.blocked', { userId: account?.id ?? null, detail: { scope } });

  // Narrowest first: one blocked address does not use up the account's limit
  const pair = device ? `device:${device}` : `login:${address}:${network}`;
  const counted = [
    ...(network ? [[`address:${network}`, limits.address, 'address']] : []),
    [pair, limits.login, 'login'],
    ...(device ? [] : [[`account:${address}`, limits.account, 'account']]),
  ];
  for (const [name, limit, scope] of counted) {
    await countAttempt(name, limit, blocked(scope));
  }

  const correct = account
    ? await verifyPassword(password, account.password_hash)
    : await verifyNothing(password);
  if (!correct) {
    await audit(context, 'login.failed', { userId: account?.id ?? null });
    throw invalid();
  }

  for (const [name] of counted) {
    await refundAttempt(name);
  }
  if (account.disabled_at !== null) {
    throw new AuthError('This account is disabled', 'ACCOUNT_DISABLED', 403);
  }
  if (requireVerifiedEmail && account.email_verified_at === null) {
    throw new AuthError('Confirm your email address first', 'EMAIL_NOT_VERIFIED', 403);
  }
  if (account.totp_enabled_at !== null || account.passkey_only_at !== null) {
    const challenge = await ifUnchanged(account, () => issueToken('mfa', account.id));
    return { mfaRequired: true, passkeyOnly: account.passkey_only_at !== null, challenge };
  }
  const result = await finishLogin(account, context, false);
  await clearAttempts(pair);
  return result;
}

/**
 * Finish a login only if the account is still as it was when the password was
 * checked, which took a while. Otherwise a login begun with the old password
 * could end after the owner had changed it, and stay logged in.
 */
async function ifUnchanged(account, finish) {
  const db = await accountsDatabase();
  return db.transaction(async () => {
    const now = await lockAccount(account.id);
    const same =
      now &&
      now.password_hash === account.password_hash &&
      now.totp_enabled_at === account.totp_enabled_at &&
      now.passkey_only_at === account.passkey_only_at &&
      now.disabled_at === null;
    if (!same) {
      throw invalid();
    }
    return finish();
  });
}

/** Second step of a login: the code from the authenticator app, or a recovery code. */
export async function completeLogin(challenge, code, context = null) {
  const userId = await peekToken('mfa', challenge);
  const expired = () => new AuthError('Log in again', 'INVALID_TOKEN', 401);
  if (userId === null) {
    throw expired();
  }
  const account = await findById(userId);
  await checkSecondFactor(account, code, context);
  return finishLogin(account, context, true, async () => {
    if ((await takeToken('mfa', challenge)) === null) {
      throw expired();
    }
  });
}

async function finishLogin(account, context, mfa, before) {
  const sessionId = await ifUnchanged(account, async () => {
    await before?.();
    return startSession(account.id, context, { mfa });
  });
  await audit(context, 'login', { userId: account.id, detail: { mfa } });
  return {
    user: await describeUser(account),
    sessionId,
    deviceCookie: await rememberDevice(account.id, context),
  };
}

/** Ask for the password again before something sensitive. */
export async function confirmPassword(userId, password, context = null) {
  const account = await findById(userId);
  const name = `confirm:${userId}`;
  await countAttempt(name, authSettings().limits.confirm, () =>
    audit(context, 'confirm.blocked', { userId })
  );
  if (!(await verifyPassword(password, account.password_hash))) {
    throw new AuthError('Wrong password', 'INVALID_CREDENTIALS', 401);
  }
  await clearAttempts(name);
  return account;
}

/**
 * Record that the person behind a session has just proved who they are. The
 * password is enough for `recentMinutes`. Changing how the account logs in also
 * takes the second factor, when there is one: a two-factor code, or a recovery
 * code when only passkeys log in.
 */
export async function confirmIdentity(session, { password, code }, context = null) {
  const needsPasskey = () => new AuthError('Use your passkey to continue', 'PASSKEY_REQUIRED', 403);
  if (session.user.passkey_only && !code) {
    throw needsPasskey();
  }
  const account = await confirmPassword(session.user.id, password, context);
  if (account.passkey_only_at !== null && !code) {
    throw needsPasskey();
  }
  const twoFactor = account.totp_enabled_at !== null || account.passkey_only_at !== null;
  if (twoFactor && code) {
    await checkSecondFactor(account, code, context);
  }
  const now = Date.now();
  const proved = !twoFactor || code ? { proved_at: now } : {};
  await ifUnchanged(account, () => holdSession(session, { password_at: now, ...proved }));
}

// ── Passwords ────────────────────────────────────────────────

// With a reset token the email account decides. Without one, the password that
// was checked must still be the current one, or an old password could undo a
// reset. Returns what `finish(account)` returns, saved together with the change.
async function replacePassword(account, password, { token, session, finish } = {}) {
  await checkNewPassword(password, account);
  const passwordHash = await hashPassword(password);
  const db = await accountsDatabase();
  const result = await db.transaction(async () => {
    const now = await lockAccount(account.id);
    if (session) {
      await holdSession(session);
    }
    if (token && (await takeToken('reset', token)) === null) {
      throw new AuthError('This link has expired or was already used', 'INVALID_TOKEN', 400);
    }
    if (!token && now.password_hash !== account.password_hash) {
      throw new AuthError('Wrong password', 'INVALID_CREDENTIALS', 401);
    }
    await db.run(
      'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [passwordHash, account.id]
    );
    if (token && account.email_verified_at === null) {
      await setSecurity(account.id, { email_verified_at: Date.now() });
    }
    // Whoever had the old password is out
    await endAllSessions(account.id);
    await db.run('DELETE FROM auth_tokens WHERE user_id = ?', [account.id]);
    await db.run('DELETE FROM auth_challenges WHERE user_id = ?', [account.id]);
    if (token && now.passkey_only_at === null) {
      // The owner is taking the account back, perhaps from someone who added
      // a passkey of their own. With passkey-only on, the password logs nobody
      // in, so a reset must not remove what does.
      await db.run('DELETE FROM auth_passkeys WHERE user_id = ?', [account.id]);
    }
    return finish?.(now);
  });
  sendEmail({
    type: 'password-changed',
    to: account.email,
    subject: `Your ${authSettings().appName} password was changed`,
    text: `Your password was just changed and every device was logged out.${token && account.passkey_only_at === null ? ' Any passkeys were removed; add yours again after logging in.' : ''} If this was not you, use "Forgot password" now to take your account back.`,
  });
  return result;
}

/** Change a password. Logs out every device; returns a new session for this one. */
export async function changePassword(session, currentPassword, newPassword, context = null) {
  const account = await confirmPassword(session.user.id, currentPassword, context);
  const token = await replacePassword(account, newPassword, {
    session,
    finish: (now) =>
      startSession(account.id, context, {
        mfa: session.mfa,
        passkeyAt: session.passkeyAt,
        // With passkey-only on, a password must not count as proof of who this is
        ...(now.passkey_only_at === null ? {} : { passwordAt: session.passwordAt }),
      }),
  });
  await audit(context, 'password.changed', { userId: account.id });
  return token;
}

/**
 * Email a reset link. Never reports whether the account exists; call it without
 * waiting if the time it takes would show that.
 */
export async function requestPasswordReset(email, context = null) {
  const account = await findByEmail(normalizeEmail(email));
  if (!account || account.disabled_at !== null || !(await mayEmail('reset-password', account.id))) {
    return;
  }
  const url = await createResetLink(account.id);
  await audit(context, 'password.reset_requested', { userId: account.id });
  sendEmail({
    type: 'reset-password',
    // The stored address, not the typed one: look-alike letters can match
    to: account.email,
    url,
    subject: `Reset your ${authSettings().appName} password`,
    text: `Open this link to choose a new password:\n\n${url}\n\nIt works once, for 30 minutes. If you did not ask for this, ignore this email: your password has not changed.`,
  });
}

export async function createResetLink(userId) {
  return emailLink(authSettings().pages.resetPassword, await issueToken('reset', userId));
}

/** Set a new password with a reset token. Does not log in, so two-factor still applies. */
export async function resetPassword(token, newPassword, context = null) {
  await limitAddress('token', context);
  const userId = await peekToken('reset', token);
  if (userId === null) {
    throw new AuthError('This link has expired or was already used', 'INVALID_TOKEN', 400);
  }
  const account = await findById(userId);
  await replacePassword(account, newPassword, { token });
  // The owner may have been locked out by someone else's guesses
  const address = normalizeEmail(account.email);
  await clearAttempts(`account:${address}`);
  await clearAttempts(`login:${address}:${clientOf(context).network}`);
  await clearAttempts(`confirm:${userId}`);
  await audit(context, 'password.reset', { userId });
}

// ── Two-factor ───────────────────────────────────────────────

const secretOwner = (userId) => `totp:${userId}`;

async function checkSecondFactor(account, code, context, { setup = false } = {}) {
  const userId = account.id;
  const name = `mfa:${userId}`;
  await countAttempt(name, authSettings().limits.confirm, () =>
    audit(context, 'mfa.blocked', { userId })
  );
  if (!(await useCode(account, typeof code === 'string' ? code.trim() : '', context, setup))) {
    await audit(context, 'mfa.failed', { userId });
    throw new AuthError('Wrong code', 'INVALID_CODE', 401);
  }
  await clearAttempts(name);
}

async function useCode(account, code, context, setup) {
  const db = await accountsDatabase();
  const digits = code.replaceAll(' ', '');
  // A secret that was never turned on may be someone else's
  const usesCodes = setup || (account.totp_enabled_at !== null && account.passkey_only_at === null);
  if (usesCodes && /^\d{6}$/.test(digits)) {
    const step = matchTotp(decrypt(account.totp_secret, secretOwner(account.id)), digits);
    if (step === null) {
      return false;
    }
    // Each code works once, even if someone watched it being typed
    const { changes } = await db.run(
      `UPDATE auth_security SET totp_last_step = ?
       WHERE user_id = ? AND (totp_last_step IS NULL OR totp_last_step < ?)`,
      [step, account.id, step]
    );
    return changes === 1;
  }
  const { changes } = await db.run(
    'DELETE FROM auth_recovery_codes WHERE user_id = ? AND code_hash = ?',
    [account.id, hashToken(normalizeRecoveryCode(code))]
  );
  if (changes === 1) {
    await audit(context, 'mfa.recovery_code_used', { userId: account.id });
  }
  return changes === 1;
}

/**
 * Before adding a way to log in that outlives a password reset. Otherwise a
 * stranger could sign up with someone's address and lock its real owner out.
 */
export function checkEmailIsTheirs(account) {
  if (authSettings().sendEmail && account.email_verified_at === null) {
    throw new AuthError('Confirm your email address first', 'EMAIL_NOT_VERIFIED', 403);
  }
}

/** Replace a user's recovery codes. Returns the new ones, which cannot be shown again. */
export async function replaceRecoveryCodes(userId) {
  const codes = newRecoveryCodes();
  const db = await accountsDatabase();
  await db.run('DELETE FROM auth_recovery_codes WHERE user_id = ?', [userId]);
  await db.table('auth_recovery_codes').insert(
    codes.map((value) => ({
      user_id: userId,
      code_hash: hashToken(normalizeRecoveryCode(value)),
    }))
  );
  return codes;
}

/**
 * Begin two-factor setup.
 * @returns {Promise<{ secret: string, url: string }>} show `url` as a QR code
 */
export async function setupMfa(session, password, context = null) {
  const userId = session.user.id;
  const account = await confirmPassword(userId, password, context);
  if (account.totp_enabled_at !== null) {
    throw new AuthError('Two-factor login is already on', 'MFA_ALREADY_ON', 409);
  }
  if (account.passkey_only_at !== null) {
    throw new AuthError('Passkeys already protect this account', 'PASSKEY_ONLY', 409);
  }
  checkEmailIsTheirs(account);
  const bytes = randomBytes(20);
  // Checking the password took a while: the owner may have locked down since
  await ifUnchanged(account, async () => {
    await holdSession(session);
    await setSecurity(userId, {
      totp_secret: encrypt(bytes, secretOwner(userId)),
      totp_last_step: null,
    });
  });
  const secret = toBase32(bytes);
  const issuer = encodeURIComponent(authSettings().appName);
  return {
    secret,
    url: `otpauth://totp/${issuer}:${encodeURIComponent(account.email)}?secret=${secret}&issuer=${issuer}`,
  };
}

/**
 * Finish setup with a code from the app, which proves it was scanned. Other
 * devices are logged out.
 * @returns {Promise<string[]>} recovery codes, which cannot be shown again
 */
export async function enableMfa(session, code, context = null) {
  const userId = session.user.id;
  const account = await findById(userId);
  if (account.totp_enabled_at !== null) {
    throw new AuthError('Two-factor login is already on', 'MFA_ALREADY_ON', 409);
  }
  if (account.totp_secret === null) {
    throw new AuthError('Start two-factor setup first', 'MFA_NOT_STARTED', 400);
  }
  if (typeof code !== 'string' || !/^\s*\d{3} ?\d{3}\s*$/.test(code)) {
    throw new AuthError('Enter the 6-digit code from your app', 'INVALID_CODE', 401);
  }
  await checkSecondFactor(account, code, context, { setup: true });
  const db = await accountsDatabase();
  const codes = await db.transaction(async () => {
    const now = await lockAccount(userId);
    if (now.totp_secret !== account.totp_secret) {
      throw new AuthError('Start two-factor setup again', 'MFA_NOT_STARTED', 400);
    }
    // The session may have been ended while the code was being checked
    await holdSession(session, { mfa: 1, proved_at: null });
    await setSecurity(userId, { totp_enabled_at: Date.now() });
    await db.run('DELETE FROM auth_tokens WHERE user_id = ?', [userId]);
    await db.run('DELETE FROM auth_challenges WHERE user_id = ?', [userId]);
    await endAllSessions(userId, { except: session.id });
    return replaceRecoveryCodes(userId);
  });
  await audit(context, 'mfa.enabled', { userId });
  return codes;
}

/** Turn two-factor off. Needs the password and a code. */
export async function disableMfa(userId, password, code, context = null) {
  const account = await confirmPassword(userId, password, context);
  if (account.totp_enabled_at === null) {
    return;
  }
  await checkSecondFactor(account, code, context);
  const db = await accountsDatabase();
  await db.transaction(async () => {
    const now = await lockAccount(userId);
    if (now.passkey_only_at === null) {
      await setSecurity(userId, NO_TOTP);
      await db.run('DELETE FROM auth_recovery_codes WHERE user_id = ?', [userId]);
    }
  });
  await audit(context, 'mfa.disabled', { userId });
  sendEmail({
    type: 'mfa-disabled',
    to: account.email,
    subject: `Two-factor login was turned off for ${authSettings().appName}`,
    text: 'Two-factor login was just turned off for your account. If this was not you, change your password now.',
  });
}

export const NO_TOTP = { totp_secret: null, totp_enabled_at: null, totp_last_step: null };

/**
 * Remove two-factor and passkeys, for someone who lost their devices and
 * codes, and log out every device. The password alone logs in again, so check
 * who is asking. For admins.
 */
export async function clearMfa(userId) {
  const db = await accountsDatabase();
  await db.transaction(async () => {
    await lockAccount(userId);
    await setSecurity(userId, { ...NO_TOTP, passkey_only_at: null });
    for (const table of ['auth_recovery_codes', 'auth_passkeys', 'auth_challenges']) {
      await db.run(`DELETE FROM ${table} WHERE user_id = ?`, [userId]);
    }
    await endAllSessions(userId);
  });
}

// ── Administration ───────────────────────────────────────────

/** Stop an account from logging in, and log it out everywhere. */
export async function disableUser(userId) {
  const db = await accountsDatabase();
  await db.transaction(async () => {
    await lockAccount(userId);
    await setSecurity(userId, { disabled_at: Date.now() });
    await endAllSessions(userId);
    await db.run('DELETE FROM auth_tokens WHERE user_id = ?', [userId]);
  });
}

export async function enableUser(userId) {
  await setSecurity(userId, { disabled_at: null });
}
