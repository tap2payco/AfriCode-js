/**
 * Settings for the built-in accounts, from `auth` in africode.config.js.
 *
 * @module core/server/auth/settings
 */
import { AfriCodeError } from '../../errors.js';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const DEFAULTS = {
  endpoints: false,
  // Let anyone sign up through /api/auth/register
  registration: true,
  requireVerifiedEmail: false,
  // Public address of the site, used in emailed links. Or set APP_URL.
  baseUrl: null,
  // async ({ to, subject, text, type, url }) => { ... }
  sendEmail: null,
  // Name shown in authenticator apps and emails
  appName: 'AfriCode app',
  // Encrypts two-factor secrets. Set AUTH_SECRET instead of writing it here.
  secret: null,
  // Session cookies over plain http, outside development
  insecureCookies: false,
  roles: {},
  // rpId: the domain passkeys belong to, by default the one in APP_URL. Set it
  // to a parent domain to share them between subdomains. It cannot be changed
  // later without losing everyone's passkeys.
  // origins: other addresses that may use them, such as https://app.duka.example
  passkeys: { rpId: null, origins: [] },
  pages: { login: null, resetPassword: '/reset-password', verifyEmail: '/verify-email' },
  passwords: { minLength: 8, checkBreached: false },
  sessions: { idleMs: 7 * DAY, maxMs: 30 * DAY },
  limits: {
    // Failed logins to one account from one address
    login: { max: 5, windowMs: 15 * MINUTE },
    // Failed logins to one account from everywhere, against botnets
    account: { max: 50, windowMs: HOUR },
    // Failed logins from one address to any account, against password lists
    address: { max: 100, windowMs: 15 * MINUTE },
    // Wrong two-factor codes, or wrong passwords while already logged in
    confirm: { max: 5, windowMs: 15 * MINUTE },
    register: { max: 20, windowMs: HOUR },
    // Emails of one kind to one account. No longer than a reset link lasts, so
    // that someone using them up still leaves the owner a working link.
    email: { max: 3, windowMs: 30 * MINUTE },
  },
};

let settings = { ...DEFAULTS, dev: false, trustProxy: false };

/** An error whose message and status are safe to send to the visitor. */
export class AuthError extends AfriCodeError {
  constructor(message, code, statusCode, extra = {}) {
    super(message, code, {}, statusCode);
    this.name = 'AuthError';
    this.expose = true;
    this.extra = extra;
  }

  toResponse() {
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
    if (this.extra.retryAfter) {
      headers['Retry-After'] = String(this.extra.retryAfter);
    }
    return new Response(JSON.stringify({ error: this.message, code: this.code, ...this.extra }), {
      status: this.statusCode,
      headers,
    });
  }
}

/** Called by the server with the project's config. */
export function configureAuth(options = {}, { dev = false, trustProxy = false } = {}) {
  const merged = { ...DEFAULTS };
  for (const [key, value] of Object.entries(options ?? {})) {
    if (!(key in DEFAULTS)) {
      // A misspelt security option must not be silently off
      console.warn(`[AfriCode] Unknown auth option "${key}" in africode.config.js`);
    } else if (['pages', 'passwords', 'sessions', 'limits', 'passkeys'].includes(key)) {
      for (const name of Object.keys(value ?? {})) {
        if (!(name in DEFAULTS[key])) {
          console.warn(`[AfriCode] Unknown auth option "${key}.${name}" in africode.config.js`);
        }
      }
      merged[key] = { ...DEFAULTS[key], ...value };
      if (key === 'limits') {
        for (const name of Object.keys(DEFAULTS.limits)) {
          merged.limits[name] = { ...DEFAULTS.limits[name], ...value?.[name] };
        }
      }
    } else if (value !== undefined) {
      merged[key] = value;
    }
  }
  checkNumbers('passwords', { minLength: merged.passwords.minLength });
  checkNumbers('sessions', merged.sessions);
  for (const [name, limit] of Object.entries(merged.limits)) {
    checkNumbers(`limits.${name}`, { max: limit.max, windowMs: limit.windowMs });
  }
  checkPasskeys(merged);
  if (merged.requireVerifiedEmail && !merged.sendEmail && !dev) {
    throw new Error('auth.requireVerifiedEmail needs auth.sendEmail, or nobody could log in');
  }
  if (merged.sendEmail && !merged.baseUrl && !process.env.APP_URL && !dev) {
    throw new Error('auth.sendEmail needs APP_URL, the public address of the site, for its links');
  }
  settings = { ...merged, dev, trustProxy };
}

// `count > undefined` is never true, so a bad number would switch a limit off
function checkNumbers(where, values) {
  for (const [name, value] of Object.entries(values)) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
      throw new TypeError(`auth.${where}.${name} must be a number above 0, not ${String(value)}`);
    }
  }
}

function checkPasskeys({ passkeys: { rpId, origins }, baseUrl }) {
  if (!Array.isArray(origins)) {
    throw new TypeError('auth.passkeys.origins must be a list');
  }
  for (const origin of origins) {
    const valid =
      typeof origin === 'string' &&
      (/^android:apk-key-hash:[\w-]+$/.test(origin) ||
        (URL.canParse(origin) &&
          origin.startsWith('https://') &&
          new URL(origin).origin === origin));
    if (!valid) {
      throw new TypeError(
        `auth.passkeys.origins must be addresses like https://app.duka.example, not ${String(origin)}`
      );
    }
  }
  const site = process.env.APP_URL || baseUrl;
  if (rpId !== null && site) {
    const host = new URL(site).hostname;
    if (host !== rpId && !host.endsWith(`.${rpId}`)) {
      throw new Error(`auth.passkeys.rpId "${rpId}" must be ${host} or a domain it belongs to`);
    }
  }
}

export function authSettings() {
  return settings;
}

/** Cookies without `Secure`: in development, or when the project opts in. */
export function usesInsecureCookies() {
  return settings.dev || settings.insecureCookies;
}

/** Public address of the site. Never from the request, whose Host can be forged. */
function siteUrl() {
  return process.env.APP_URL || settings.baseUrl || (settings.dev && 'http://localhost:3000');
}

/**
 * The site passkeys belong to: the "relying party" in WebAuthn.
 * @returns {{ rpId: string, isOurOrigin: (origin: string) => boolean }}
 */
export function passkeySite() {
  const site = siteUrl();
  const url = site ? new URL(site) : null;
  const local = url?.hostname === 'localhost';
  const isIp = url && (/^[\d.]+$/.test(url.hostname) || url.hostname.startsWith('['));
  if (!url || isIp || (url.protocol !== 'https:' && !local)) {
    console.error(
      '[Auth] Passkeys need APP_URL to be the https:// address of the site, with a domain name'
    );
    throw new AuthError('Passkeys are not available', 'PASSKEYS_NOT_AVAILABLE', 503);
  }
  const allowed = new Set([url.origin, ...settings.passkeys.origins]);
  const anyPort = settings.dev && local;
  return {
    rpId: settings.passkeys.rpId ?? url.hostname,
    isOurOrigin: (origin) =>
      allowed.has(origin) || (anyPort && /^http:\/\/localhost(:\d+)?$/.test(origin)),
  };
}

/**
 * Build an emailed link. The address never comes from the request: a forged
 * Host header would put an attacker's site in a genuine email. The token goes
 * after #, which browsers do not send to servers, logs or other sites.
 */
export function emailLink(page, token) {
  const base = siteUrl();
  if (!base) {
    throw new Error('Set APP_URL (or auth.baseUrl) to the public address of the site');
  }
  const url = new URL(page, base);
  url.hash = `token=${token}`;
  return url.href;
}

export function canSendEmail() {
  return Boolean(settings.sendEmail) || settings.dev;
}

/** Send in the background: how long it takes must not show whether an account exists. */
export function sendEmail(message) {
  if (!settings.sendEmail) {
    if (settings.dev) {
      console.log(
        `[AfriCode] Email to ${message.to} (auth.sendEmail is not set):\n${message.text}`
      );
    }
    return;
  }
  Promise.resolve()
    .then(() => settings.sendEmail(message))
    .catch((error) => console.error(`[AfriCode] Could not send ${message.type} email:`, error));
}
