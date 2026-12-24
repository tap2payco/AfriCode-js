/**
 * `africode user`: manage accounts from the server's command line. This is how
 * the first administrator is made.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { configureDatabase } from '../../database.js';
import {
  assignRole,
  audit,
  clearMfa,
  configureAuth,
  createResetLink,
  createUser,
  disableUser,
  enableUser,
  findUser,
  listPasskeys,
  removeRole,
} from '../../server/auth.js';
import { newToken } from '../../server/auth/crypto.js';
import { emailLink } from '../../server/auth/settings.js';
import { closeConnections } from '../../sql.js';

const USAGE = `Usage:
  africode user show <email>
  africode user create <email> <username> <full name>   prints a link to set the password
  africode user link <email>                            a new link to set the password
  africode user grant <email> <role>
  africode user revoke <email> <role>
  africode user disable <email>
  africode user enable <email>
  africode user reset-2fa <email>                       for a lost phone: removes codes and passkeys`;

export async function manageUser([action, email, ...rest], { cwd = process.cwd() } = {}) {
  const configPath = join(cwd, 'africode.config.js');
  let config = {};
  if (existsSync(configPath)) {
    const module = await import(pathToFileURL(configPath).href);
    config = module.default || module.config || {};
  }
  configureDatabase(config.database, { root: cwd });
  configureAuth(config.auth, { dev: process.env.NODE_ENV !== 'production' });

  try {
    console.log(await perform(action, email, rest));
  } catch (error) {
    console.error(`✗ ${error.message}`);
    process.exitCode = 1;
  } finally {
    await closeConnections();
  }
}

async function perform(action, email, [value, ...more]) {
  const actions = ['show', 'create', 'link', 'grant', 'revoke', 'disable', 'enable', 'reset-2fa'];
  if (
    !actions.includes(action) ||
    !email ||
    (['grant', 'revoke', 'create'].includes(action) && !value)
  ) {
    throw new Error(`Missing or unknown arguments.\n${USAGE}`);
  }
  if (action === 'create') {
    emailLink('/', ''); // fail before creating anything if APP_URL is missing
    const user = await createUser({
      email,
      username: value,
      full_name: more.join(' ') || value,
      password: newToken(), // never shown; replaced through the link
    });
    await audit(null, 'account.created', { userId: user.id, detail: { via: 'cli' } });
    return `✓ Created ${user.email}. Open this within 30 minutes to set the password:\n${await createResetLink(user.id)}`;
  }

  const user = await findUser(email);
  if (!user) {
    throw new Error(`No account has the email ${email}`);
  }
  if (action === 'link') {
    const link = await createResetLink(user.id);
    await audit(null, 'admin.link', { userId: user.id, detail: { via: 'cli' } });
    return `Open this within 30 minutes to set a new password:\n${link}`;
  }
  switch (action) {
    case 'grant':
      await assignRole(user.id, value);
      break;
    case 'revoke':
      await removeRole(user.id, value);
      break;
    case 'disable':
      await disableUser(user.id);
      break;
    case 'enable':
      await enableUser(user.id);
      break;
    case 'reset-2fa':
      await clearMfa(user.id);
      break;
    default:
      break;
  }
  if (action !== 'show') {
    await audit(null, `admin.${action}`, { userId: user.id, detail: { via: 'cli', value } });
  }
  const now = await findUser(email);
  return [
    `✓ ${now.email} (id ${now.id}, ${now.username})`,
    `  status:         ${now.disabled ? 'disabled' : 'active'}`,
    `  email verified: ${now.email_verified ? 'yes' : 'no'}`,
    `  two-factor:     ${now.mfa_enabled ? 'on' : 'off'}`,
    `  passkeys:       ${(await listPasskeys(now.id)).length}${now.passkey_only ? ' (password login is off)' : ''}`,
    `  roles:          ${now.roles.join(', ') || 'none'}`,
    `  permissions:    ${now.permissions.join(', ') || 'none'}`,
  ].join('\n');
}
