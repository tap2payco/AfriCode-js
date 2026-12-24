/**
 * Logging in with a passkey: a fingerprint, face or PIN on the person's own
 * device. It works only on the real site, so it cannot be phished.
 *
 * @module core/server/auth/passkeys
 */
import { isUniqueViolation } from '../../sql.js';
import {
  NO_TOTP,
  checkEmailIsTheirs,
  findById,
  lockAccount,
  replaceRecoveryCodes,
  setSecurity,
} from './accounts.js';
import { audit, clientOf, countAttempt } from './attempts.js';
import { hashToken, newToken } from './crypto.js';
import { accountsDatabase } from './schema.js';
import {
  describeUser,
  endAllSessions,
  holdSession,
  rememberDevice,
  startSession,
} from './sessions.js';
import { AuthError, authSettings, passkeySite, sendEmail } from './settings.js';
import { ALGORITHMS, PasskeyRefused, readAssertion, readRegistration } from './webauthn.js';

const MINUTE = 60_000;
const CHALLENGE_LIFE = 5 * MINUTE;
const RECENT = 10 * MINUTE;
const MAX_PASSKEYS = 20;

// PostgreSQL gives BIGINT ids, which a project's own users table may have, as text
const sameId = (a, b) => String(a) === String(b);

// ── Challenges ───────────────────────────────────────────────

async function issueChallenge(purpose, userId) {
  const db = await accountsDatabase();
  const challenge = newToken();
  await db.table('auth_challenges').insert({
    challenge_hash: hashToken(challenge),
    purpose,
    user_id: userId,
    expires_at: Date.now() + CHALLENGE_LIFE,
  });
  if (Math.random() < 0.02) {
    await db.run('DELETE FROM auth_challenges WHERE expires_at <= ?', [Date.now()]);
  }
  return challenge;
}

/** Use a challenge up, so that a recorded answer is worthless. One statement, one winner. */
async function takeChallenge(challenge, purpose, userId) {
  const db = await accountsDatabase();
  const row = await db.get(
    `DELETE FROM auth_challenges WHERE challenge_hash = ? AND purpose = ? AND expires_at > ?
     RETURNING user_id`,
    [hashToken(challenge), purpose, Date.now()]
  );
  if (!row || !sameId(row.user_id, userId)) {
    throw new AuthError('That took too long. Try again', 'CHALLENGE_EXPIRED', 400);
  }
}

// A passkey cannot be guessed, so failures block nobody: people often share an
// address. The limit only keeps junk from filling the audit log.
async function isWorthLogging(context) {
  try {
    await countAttempt(`passkey:${clientOf(context).network}`, authSettings().limits.address);
    return true;
  } catch (error) {
    if (error instanceof AuthError) {
      return false;
    }
    throw error;
  }
}

/** Run a check, turning a refusal into an error that is safe to show. */
async function refusing(context, userId, action) {
  try {
    return await action();
  } catch (error) {
    if (!(error instanceof PasskeyRefused)) {
      throw error;
    }
    if (await isWorthLogging(context)) {
      await audit(context, 'passkey.failed', { userId, detail: { reason: error.message } });
    }
    throw new AuthError('This passkey could not be verified', 'INVALID_PASSKEY', 401);
  }
}

/**
 * A stolen session must not be enough to change how the account logs in, nor
 * a password when there is a second factor. Being logged in, however recently,
 * proves nothing: see confirmIdentity().
 */
function requireProof(session) {
  if (session.provedAt !== null && Date.now() - session.provedAt <= RECENT) {
    return;
  }
  throw session.user.passkey_only
    ? new AuthError('Use your passkey to continue', 'PASSKEY_REQUIRED', 403)
    : new AuthError('Confirm that it is you first', 'PASSWORD_REQUIRED', 403, {
        codeRequired: session.user.mfa_enabled,
      });
}

// ── Adding and removing ──────────────────────────────────────

async function passkeysOf(userId) {
  const db = await accountsDatabase();
  return db.query(
    `SELECT credential_id, name, transports, synced, created_at, last_used_at
     FROM auth_passkeys WHERE user_id = ? ORDER BY created_at, credential_id`,
    [userId]
  );
}

const describePasskey = (row) => ({
  id: row.credential_id,
  name: row.name,
  synced: Boolean(row.synced),
  created_at: Number(row.created_at),
  last_used_at: row.last_used_at === null ? null : Number(row.last_used_at),
});

const asCredential = (row) => ({
  type: 'public-key',
  id: row.credential_id,
  transports: JSON.parse(row.transports),
});

/** A user's passkeys, for a settings page. */
export async function listPasskeys(userId) {
  return (await passkeysOf(userId)).map(describePasskey);
}

// Random, because devices show it to anyone holding them. Kept for good, so
// that a device replaces its old passkey instead of listing two.
async function handleOf(userId) {
  const db = await accountsDatabase();
  await db.run('INSERT INTO auth_security (user_id) VALUES (?) ON CONFLICT DO NOTHING', [userId]);
  await db.run(
    'UPDATE auth_security SET passkey_handle = ? WHERE user_id = ? AND passkey_handle IS NULL',
    [newToken(), userId]
  );
  const row = await db.get('SELECT passkey_handle FROM auth_security WHERE user_id = ?', [userId]);
  return row.passkey_handle;
}

/** What the browser needs to make a passkey for the logged-in user. */
export async function newPasskeyOptions(session) {
  const site = passkeySite();
  requireProof(session);
  const userId = session.user.id;
  const account = await findById(userId);
  checkEmailIsTheirs(account);
  const existing = await passkeysOf(userId);
  checkRoom(existing.length);
  return {
    rp: { id: site.rpId, name: authSettings().appName },
    user: {
      id: await handleOf(userId),
      name: account.email,
      displayName: account.full_name || account.username,
    },
    challenge: await issueChallenge('register', userId),
    pubKeyCredParams: ALGORITHMS.map((alg) => ({ type: 'public-key', alg })),
    timeout: CHALLENGE_LIFE,
    excludeCredentials: existing.map(asCredential),
    authenticatorSelection: {
      residentKey: 'required',
      requireResidentKey: true,
      userVerification: 'required',
    },
    attestation: 'none',
  };
}

function checkRoom(count) {
  if (count >= MAX_PASSKEYS) {
    throw new AuthError('Remove a passkey before adding another', 'TOO_MANY_PASSKEYS', 409);
  }
}

/** Save the passkey the browser made. */
export async function addPasskey(session, credential, { name } = {}, context = null) {
  const userId = session.user.id;
  const passkey = await refusing(context, userId, () =>
    readRegistration(credential, passkeySite())
  );
  await takeChallenge(passkey.challenge, 'register', userId);
  const text = typeof name === 'string' ? name.slice(0, 1000).replace(/\p{Cc}/gu, '') : '';
  const label = [...text.trim()].slice(0, 100).join('');
  const db = await accountsDatabase();
  const row = {
    credential_id: passkey.id,
    user_id: userId,
    name: label || 'Passkey',
    public_key: passkey.publicKey,
    algorithm: passkey.algorithm,
    sign_count: passkey.signCount,
    transports: JSON.stringify(passkey.transports),
    syncable: passkey.syncable ? 1 : 0,
    synced: passkey.synced ? 1 : 0,
    created_at: Date.now(),
    last_used_at: null,
  };
  let account;
  try {
    account = await db.transaction(async () => {
      const now = await lockAccount(userId);
      await holdSession(session);
      checkRoom((await passkeysOf(userId)).length);
      await db.table('auth_passkeys').insert(row);
      return now;
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AuthError('This passkey is already in use', 'PASSKEY_EXISTS', 409);
    }
    throw error;
  }
  await audit(context, 'passkey.added', { userId, detail: { name: row.name } });
  tell(account, 'passkey-added', 'A passkey was added to your', [
    `A passkey called "${row.name}" was just added to your account and can log in to it.`,
    'If this was not you, use "Forgot password" now, which also removes it.',
  ]);
  return describePasskey(row);
}

function tell(account, type, what, lines) {
  const { appName } = authSettings();
  sendEmail({
    type,
    to: account.email,
    subject: `${what} ${appName} account`,
    text: lines.join(' '),
  });
}

/** Remove a passkey, such as one on a lost phone. Logs out every other device. */
export async function removePasskey(session, id, context = null) {
  requireProof(session);
  const userId = session.user.id;
  const db = await accountsDatabase();
  const { account, name } = await db.transaction(async () => {
    const now = await lockAccount(userId);
    await holdSession(session);
    const removed = await db.get(
      'DELETE FROM auth_passkeys WHERE credential_id = ? AND user_id = ? RETURNING name',
      [String(id), userId]
    );
    if (!removed) {
      throw new AuthError('No such passkey', 'NOT_FOUND', 404);
    }
    if (now.passkey_only_at !== null && (await passkeysOf(userId)).length === 0) {
      throw new AuthError(
        'Add another passkey first, or allow password login again',
        'LAST_PASSKEY',
        409
      );
    }
    // The lost phone is still logged in
    await endAllSessions(userId, { except: session.id });
    return { account: now, name: removed.name };
  });
  await audit(context, 'passkey.removed', { userId, detail: { name } });
  tell(account, 'passkey-removed', 'A passkey was removed from your', [
    `The passkey "${name}" can no longer log in to your account, and your other devices were logged out.`,
    'If this was not you, change your password now.',
  ]);
}

// ── Using one ────────────────────────────────────────────────

/** What the browser needs to log in. The same for everyone, so it reveals nobody. */
export async function passkeyLoginOptions() {
  return {
    rpId: passkeySite().rpId,
    challenge: await issueChallenge('login', null),
    timeout: CHALLENGE_LIFE,
    userVerification: 'required',
    allowCredentials: [],
  };
}

export async function passkeyConfirmOptions(session) {
  const { rpId } = passkeySite();
  const passkeys = await passkeysOf(session.user.id);
  if (passkeys.length === 0) {
    throw new AuthError('This account has no passkey', 'NO_PASSKEY', 404);
  }
  return {
    rpId,
    challenge: await issueChallenge('confirm', session.user.id),
    timeout: CHALLENGE_LIFE,
    userVerification: 'required',
    allowCredentials: passkeys.map(asCredential),
  };
}

/**
 * Check an answer from a passkey, then `finish(account)` while the account is
 * locked, so that a passkey removed a moment ago cannot slip through.
 */
async function usePasskey(credential, purpose, userId, finish) {
  const answer = readAssertion(credential, passkeySite());
  await takeChallenge(answer.challenge, purpose, userId);
  const unknown = () =>
    new AuthError('This passkey is not linked to an account here', 'UNKNOWN_PASSKEY', 401);
  const db = await accountsDatabase();
  return db.transaction(async () => {
    const owner = await db.get('SELECT user_id FROM auth_passkeys WHERE credential_id = ?', [
      answer.id,
    ]);
    if (!owner || (userId !== null && !sameId(owner.user_id, userId))) {
      throw unknown();
    }
    const account = await lockAccount(owner.user_id);
    const passkey = await db.get(
      `SELECT p.public_key, p.algorithm, p.sign_count, p.syncable, a.passkey_handle
       FROM auth_passkeys p JOIN auth_security a ON a.user_id = p.user_id
       WHERE p.credential_id = ? AND p.user_id = ?`,
      [answer.id, owner.user_id]
    );
    if (!passkey) {
      throw unknown();
    }
    if (!answer.isSignedBy(passkey.public_key, passkey.algorithm)) {
      throw new PasskeyRefused('wrong signature');
    }
    // Devices always name the account when the site did not
    const mayOmit = userId !== null && answer.userHandle === null;
    if (!mayOmit && answer.userHandle !== passkey.passkey_handle) {
      throw new PasskeyRefused('wrong account');
    }
    if (answer.syncable !== Boolean(passkey.syncable)) {
      throw new PasskeyRefused('changed kind of passkey');
    }
    // Synced passkeys always send 0. Others count up, so a number seen before
    // means a second copy of the key exists.
    const before = Number(passkey.sign_count);
    if ((before > 0 || answer.signCount > 0) && answer.signCount <= before) {
      throw new PasskeyRefused('copied passkey');
    }
    await db.run(
      'UPDATE auth_passkeys SET sign_count = ?, synced = ?, last_used_at = ? WHERE credential_id = ?',
      [answer.signCount, answer.synced ? 1 : 0, Date.now(), answer.id]
    );
    return finish(account);
  });
}

/**
 * Log in with a passkey: no email or password needed. Counts as two-factor,
 * because it takes the device and the person's fingerprint, face or PIN.
 * @returns {Promise<{ user: object, sessionId: string, deviceCookie: string }>}
 */
export async function loginWithPasskey(credential, context = null) {
  const { requireVerifiedEmail } = authSettings();
  const { account, sessionId } = await refusing(context, null, () =>
    usePasskey(credential, 'login', null, async (found) => {
      if (found.disabled_at !== null) {
        throw new AuthError('This account is disabled', 'ACCOUNT_DISABLED', 403);
      }
      if (requireVerifiedEmail && found.email_verified_at === null) {
        throw new AuthError('Confirm your email address first', 'EMAIL_NOT_VERIFIED', 403);
      }
      return {
        account: found,
        sessionId: await startSession(found.id, context, { mfa: true, passkeyAt: Date.now() }),
      };
    })
  );
  await audit(context, 'login', { userId: account.id, detail: { mfa: true, passkey: true } });
  return {
    user: await describeUser(account),
    sessionId,
    deviceCookie: await rememberDevice(account.id, context),
  };
}

/** Prove again who is behind a session, before something sensitive. */
export async function confirmWithPasskey(session, credential, context = null) {
  const userId = session.user.id;
  await refusing(context, userId, () =>
    usePasskey(credential, 'confirm', userId, () => {
      const now = Date.now();
      return holdSession(session, { password_at: now, passkey_at: now, proved_at: now, mfa: 1 });
    })
  );
}

/**
 * Stop the password from logging in, so that there is nothing left to phish.
 * Recovery codes, with the password, are the way back in without a passkey.
 *
 * Turning it on logs out every device, this one included, in case someone has a
 * copy of its session. `sessionId` is the new one to give this browser.
 *
 * @returns {Promise<{ recoveryCodes: string[], sessionId: string } | null>}
 *   null when turned off
 */
export async function setPasskeyOnly(session, enabled, context = null) {
  requireProof(session);
  const userId = session.user.id;
  if (enabled && (session.passkeyAt === null || Date.now() - session.passkeyAt > RECENT)) {
    // Proves that the passkey works before the password stops working
    throw new AuthError('Use your passkey to continue', 'PASSKEY_REQUIRED', 403);
  }
  const db = await accountsDatabase();
  const { account, result } = await db.transaction(async () => {
    const now = await lockAccount(userId);
    await holdSession(session);
    if (!enabled) {
      if (now.passkey_only_at !== null) {
        await setSecurity(userId, { passkey_only_at: null });
        await db.run('DELETE FROM auth_recovery_codes WHERE user_id = ?', [userId]);
      }
      return { account: now, result: null };
    }
    if ((await passkeysOf(userId)).length === 0) {
      throw new AuthError('This account has no passkey', 'NO_PASSKEY', 409);
    }
    await setSecurity(userId, { ...NO_TOTP, passkey_only_at: Date.now() });
    await db.run('DELETE FROM auth_tokens WHERE user_id = ?', [userId]);
    await db.run('DELETE FROM auth_challenges WHERE user_id = ?', [userId]);
    await endAllSessions(userId);
    return {
      account: now,
      result: {
        recoveryCodes: await replaceRecoveryCodes(userId),
        sessionId: await startSession(userId, context, {
          mfa: true,
          passkeyAt: session.passkeyAt,
          passwordAt: session.passwordAt,
        }),
      },
    };
  });
  if (!enabled && account.passkey_only_at === null) {
    return null;
  }
  await audit(context, enabled ? 'passkey.only_on' : 'passkey.only_off', { userId });
  if (enabled) {
    tell(account, 'passkey-only-on', 'Only passkeys can now log in to your', [
      'Your password alone no longer logs in to your account. Keep your recovery codes somewhere safe.',
      'If this was not you, contact support now.',
    ]);
  } else {
    tell(account, 'passkey-only-off', 'Your password works again for your', [
      'Your password can log in to your account again, and two-factor codes are off.',
      'If this was not you, change your password now.',
    ]);
  }
  return result;
}
