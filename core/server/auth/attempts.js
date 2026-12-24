/**
 * Attempt limits, kept in the database so that they survive a restart and
 * count across every server. Also the audit log.
 *
 * @module core/server/auth/attempts
 */
import { clientAddress, clientNetwork } from '../rate-limit.js';
import { hashToken } from './crypto.js';
import { accountsDatabase } from './schema.js';
import { AuthError, authSettings } from './settings.js';

/** Who is asking: from a route's context, or a plain Request. */
export function clientOf(context) {
  const request = context?.request ?? context;
  if (!request?.headers) {
    return { ip: null, network: null, userAgent: null };
  }
  const ip = clientAddress(request, {
    trustProxy: authSettings().trustProxy,
    server: context.server ?? null,
  });
  return {
    ip,
    network: ip && clientNetwork(ip),
    userAgent: request.headers.get('User-Agent')?.slice(0, 300) ?? null,
  };
}

/**
 * Count an attempt, before finding out whether it is right, so that many at
 * once cannot all slip under the limit. Throws 429 when there are too many.
 */
export async function countAttempt(name, limit, onBlocked) {
  const db = await accountsDatabase();
  const now = Date.now();
  const row = await db.get(
    `INSERT INTO auth_attempts (key, count, reset_at) VALUES (?, 1, ?)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN auth_attempts.reset_at <= ? THEN 1 ELSE auth_attempts.count + 1 END,
       reset_at = CASE WHEN auth_attempts.reset_at <= ? THEN excluded.reset_at ELSE auth_attempts.reset_at END
     RETURNING count, reset_at`,
    [hashToken(name), now + limit.windowMs, now, now]
  );
  if (Math.random() < 0.01) {
    await db.run('DELETE FROM auth_attempts WHERE reset_at <= ?', [now]);
  }
  if (row.count > limit.max) {
    if (row.count === limit.max + 1) {
      await onBlocked?.();
    }
    const retryAfter = Math.max(1, Math.ceil((Number(row.reset_at) - now) / 1000));
    throw new AuthError('Too many attempts. Try again later', 'TOO_MANY_ATTEMPTS', 429, {
      retryAfter,
    });
  }
}

/** Take back an attempt that turned out to be right. */
export async function refundAttempt(name) {
  const db = await accountsDatabase();
  await db.run('UPDATE auth_attempts SET count = count - 1 WHERE key = ? AND count > 0', [
    hashToken(name),
  ]);
}

export async function clearAttempts(name) {
  const db = await accountsDatabase();
  await db.run('DELETE FROM auth_attempts WHERE key = ?', [hashToken(name)]);
}

/**
 * Add a line to the audit log: who did what, when, and from where. Use it for
 * business events too: `audit(context, 'invoice.approved', { userId, detail: { id } })`.
 * Never put a password or token in `detail`.
 */
export async function audit(context, event, { userId = null, detail = null } = {}) {
  const db = await accountsDatabase();
  const { ip, userAgent } = clientOf(context);
  await db.run(
    'INSERT INTO auth_audit (at, event, user_id, ip, user_agent, detail) VALUES (?, ?, ?, ?, ?, ?)',
    [Date.now(), event, userId, ip, userAgent, detail === null ? null : JSON.stringify(detail)]
  );
}

/** Read the audit log, newest first. */
export async function readAudit({ userId, event, limit = 100, before } = {}) {
  const db = await accountsDatabase();
  const rows = db.table('auth_audit').orderBy('id', 'DESC').limit(limit);
  if (userId !== undefined) {
    rows.where('user_id', userId);
  }
  if (event !== undefined) {
    rows.where('event', event);
  }
  if (before !== undefined) {
    rows.where('id', '<', before);
  }
  return (await rows.all()).map((row) => ({
    ...row,
    id: Number(row.id),
    at: Number(row.at),
    detail: row.detail === null ? null : JSON.parse(row.detail),
  }));
}
