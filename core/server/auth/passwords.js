/**
 * Password hashing and the rules for choosing one.
 *
 * @module core/server/auth/passwords
 */
import { createHash } from 'node:crypto';

import { newToken } from './crypto.js';
import { AuthError, authSettings } from './settings.js';

// Far beyond any real password, and stops huge inputs from using up the CPU
const MAX_LENGTH = 1024;

const COMMON = new Set(
  (
    'password passw0rd p@ssword p@ssw0rd pass word qwerty qwertyuiop qwerty123 azerty asdfgh asdfghjkl zxcvbn ' +
    'zxcvbnm letmein welcome admin administrator root user guest login master changeme default secret ' +
    'iloveyou monkey dragon football baseball basketball superman batman sunshine princess shadow ' +
    'michael jordan charlie donald trustno1 whatever starwars pokemon computer internet samsung ' +
    'jesus jesuschrist blessed blessing mungu yesu nakupenda karibu habari mambo simba yanga hakuna matata ' +
    'hakunamatata tanzania kenya uganda africa nigeria daressalaam nairobi arsenal chelsea liverpool ' +
    'manchester barcelona realmadrid africode company business test tester testing temp temporary ' +
    'abcdef abcdefg abcdefgh abc abcd abcabc aaaaaa qazwsx qweasd qweasdzxc 1q2w3e4r 1q2w3e4r5t 1qaz2wsx ' +
    'q1w2e3r4 january february march april may june july august september october november december ' +
    'monday friday summer winter spring autumn'
  ).split(' ')
);

export function hashPassword(password) {
  return Bun.password.hash(password, { algorithm: 'argon2id', memoryCost: 65536, timeCost: 3 });
}

/** Whether this could be anyone's password at all. */
export function isPlausible(password) {
  return typeof password === 'string' && password.length > 0 && password.length <= MAX_LENGTH;
}

/** Check a password. A malformed stored hash counts as a wrong password. */
export async function verifyPassword(password, hash) {
  if (!isPlausible(password)) {
    return false;
  }
  try {
    return await Bun.password.verify(password, hash);
  } catch {
    return false;
  }
}

let decoy = null;

/** Takes as long as a real check, so timing does not show which emails exist. */
export async function verifyNothing(password) {
  decoy ??= hashPassword(newToken());
  await verifyPassword(password, await decoy);
  return false;
}

/**
 * Refuse a password an attacker would try early. Length and guessability are
 * what matter, so there are no rules about symbols or capitals.
 */
export async function checkNewPassword(password, { email = '', username = '' } = {}) {
  const { minLength, checkBreached } = authSettings().passwords;
  const weak = (message) => new AuthError(message, 'WEAK_PASSWORD', 400);
  if (typeof password !== 'string' || password.length < minLength) {
    throw weak(`Password must be at least ${minLength} characters`);
  }
  if (password.length > MAX_LENGTH) {
    throw weak(`Password must be at most ${MAX_LENGTH} characters`);
  }
  const lower = password.toLowerCase();
  // "Password123!" is "password" to an attacker
  const core = lower.replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (COMMON.has(lower) || COMMON.has(core) || /^\d+$/.test(password) || new Set(lower).size < 4) {
    throw weak('This password is too easy to guess');
  }
  let rest = lower;
  for (const known of [email, email.split('@')[0], username]) {
    if (known.length >= 4) {
      rest = rest.replaceAll(known.toLowerCase(), '');
    }
  }
  if (rest !== lower && rest.length < 6) {
    throw weak('Password must not be based on your email or username');
  }
  if (checkBreached && (await isBreached(password))) {
    throw weak('This password has appeared in a data breach. Choose another');
  }
}

// Sends only the first 5 characters of the hash, never the password. If the
// service is down the password is allowed.
async function isBreached(password) {
  const hash = createHash('sha1').update(password).digest('hex').toUpperCase();
  try {
    const response = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, {
      headers: { 'Add-Padding': 'true' },
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) {
      throw new Error(`status ${response.status}`);
    }
    return (await response.text())
      .split('\n')
      .some((line) => line.startsWith(hash.slice(5)) && !/:0\s*$/.test(line));
  } catch (error) {
    console.warn('[AfriCode] Could not check for breached passwords:', error.message);
    return false;
  }
}
