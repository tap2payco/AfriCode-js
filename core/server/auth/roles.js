/**
 * Roles and permissions.
 *
 * A permission is `area:action`, such as `invoices:approve`. A role holds a
 * list of them; `invoices:*` means everything in that area and `*` everything.
 * Roles come from `auth.roles` in africode.config.js or from defineRole().
 * Permissions are read on every request, so a change applies at once.
 *
 * @module core/server/auth/roles
 */
import { accountsDatabase } from './schema.js';
import { AuthError, authSettings } from './settings.js';

const PERMISSION = /^(\*|[a-z0-9_.-]+(:[a-z0-9_.-]+)*(:\*)?)$/i;
const ROLE = /^[a-z0-9_.-]{1,64}$/i;

function checkPermissions(permissions) {
  if (!Array.isArray(permissions)) {
    throw new TypeError('Permissions must be an array of strings');
  }
  for (const permission of permissions) {
    if (typeof permission !== 'string' || !PERMISSION.test(permission)) {
      throw new TypeError(`Invalid permission: ${JSON.stringify(permission)}`);
    }
  }
  return permissions;
}

const configured = (name) =>
  Object.hasOwn(authSettings().roles, name) ? checkPermissions(authSettings().roles[name]) : null;

/** Whether a list of held permissions includes `needed`. */
export function covers(held, needed) {
  return held.some(
    (permission) =>
      permission === '*' ||
      permission === needed ||
      (permission.endsWith(':*') && needed.startsWith(permission.slice(0, -1)))
  );
}

/** Whether a user (from getSessionUser or requireUser) may do something. */
export function can(user, permission) {
  if (typeof permission !== 'string' || !PERMISSION.test(permission) || permission.endsWith('*')) {
    throw new TypeError(`Name one permission to check, not ${JSON.stringify(permission)}`);
  }
  return Boolean(user) && covers(user.permissions ?? [], permission);
}

export async function rolePermissions(name) {
  const fromConfig = configured(name);
  if (fromConfig) {
    return fromConfig;
  }
  const db = await accountsDatabase();
  const row = await db.get('SELECT permissions FROM auth_roles WHERE name = ?', [name]);
  return row ? JSON.parse(row.permissions) : null;
}

export async function permissionsOf(userId) {
  const db = await accountsDatabase();
  const rows = await db.query(
    `SELECT ur.role, r.permissions FROM auth_user_roles ur
     LEFT JOIN auth_roles r ON r.name = ur.role WHERE ur.user_id = ? ORDER BY ur.role`,
    [userId]
  );
  const permissions = new Set(
    rows.flatMap((row) => configured(row.role) ?? JSON.parse(row.permissions ?? '[]'))
  );
  return { roles: rows.map((row) => row.role), permissions: [...permissions] };
}

function checkRoleName(name) {
  if (typeof name !== 'string' || !ROLE.test(name)) {
    throw new TypeError(`Invalid role name: ${JSON.stringify(name)}`);
  }
}

// Someone who manages roles must not be able to hand out more than they have.
// `by` that is present but empty is a visitor who is not logged in.
function checkGrant(options, permissions) {
  if (!('by' in options)) {
    return;
  }
  const held = options.by?.permissions ?? [];
  if (!options.by || !permissions.every((permission) => covers(held, permission))) {
    throw new AuthError('You cannot give permissions you do not have', 'FORBIDDEN', 403);
  }
}

/**
 * Create or change a role stored in the database.
 * @param {string} name
 * @param {string[]} permissions
 * @param {{ by?: object }} [options] - the user making the change, who must
 *   hold every permission in the role before and after it
 */
export async function defineRole(name, permissions, options = {}) {
  checkRoleName(name);
  if (configured(name)) {
    throw new Error(`The role "${name}" is defined in africode.config.js; change it there`);
  }
  checkGrant(options, checkPermissions(permissions));
  const db = await accountsDatabase();
  await db.transaction(async () => {
    checkGrant(options, (await rolePermissions(name)) ?? []);
    await db.run(
      `INSERT INTO auth_roles (name, permissions) VALUES (?, ?)
       ON CONFLICT (name) DO UPDATE SET permissions = excluded.permissions`,
      [name, JSON.stringify([...new Set(permissions)])]
    );
  });
}

export async function assignRole(userId, name, options = {}) {
  checkRoleName(name);
  const permissions = await rolePermissions(name);
  if (!permissions) {
    throw new AuthError(`There is no role called "${name}"`, 'UNKNOWN_ROLE', 400);
  }
  checkGrant(options, permissions);
  const db = await accountsDatabase();
  await db.run('INSERT INTO auth_user_roles (user_id, role) VALUES (?, ?) ON CONFLICT DO NOTHING', [
    userId,
    name,
  ]);
}

export async function removeRole(userId, name, options = {}) {
  checkGrant(options, (await rolePermissions(name)) ?? []);
  const db = await accountsDatabase();
  await db.run('DELETE FROM auth_user_roles WHERE user_id = ? AND role = ?', [userId, name]);
}
