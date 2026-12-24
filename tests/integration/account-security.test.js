/**
 * Attacks on the built-in accounts, over real HTTP. Runs on SQLite, and also on
 * PostgreSQL when TEST_DATABASE_URL points at a disposable database.
 */
import { afterAll, beforeAll, describe, expect, it, setDefaultTimeout } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { BunHTTPServer } from '../../core/bun-runtime.js';
import {
  assignRole,
  configureAuth,
  defineRole,
  disableUser,
  enableUser,
  readAudit,
  removeRole,
} from '../../core/server/auth.js';
import { authSettings } from '../../core/server/auth/settings.js';
import { matchTotp, totpCode } from '../../core/server/auth/crypto.js';
import { closeConnections, database } from '../../core/sql.js';

const AUTH = resolve(import.meta.dir, '../../core/server/auth.js');
// Password hashing is slow on purpose, and these tests do a lot of it
setDefaultTimeout(30_000);

const PASSWORD = 'correct horse battery';

const targets = [['SQLite', null]];
if (process.env.TEST_DATABASE_URL) {
  targets.push(['PostgreSQL', process.env.TEST_DATABASE_URL]);
}

const fromBase32 = (text) => {
  const bits = [...text]
    .map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0'))
    .join('');
  return Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)));
};

it('makes the codes authenticator apps make (RFC 6238)', () => {
  const secret = Buffer.from('12345678901234567890');
  expect(totpCode(secret, 1)).toBe('287082');
  expect(totpCode(secret, Math.floor(1111111109 / 30))).toBe('081804');
  expect(totpCode(secret, Math.floor(20000000000 / 30))).toBe('353130');
  expect(matchTotp(secret, '287082', 59_000)).toBe(1);
  expect(matchTotp(secret, '287082', 200_000)).toBeNull();
});

for (const [name, url] of targets) {
  describe(`account security on ${name}`, () => {
    const saved = { url: process.env.DATABASE_URL, secret: process.env.AUTH_SECRET };
    const root = mkdtempSync(join(tmpdir(), 'africode-auth-'));
    const emails = [];
    let app;
    let base;
    let counter = 0;

    const config = (auth = {}) => ({
      security: { trustProxy: true, rateLimit: false },
      auth: {
        endpoints: true,
        baseUrl: 'https://shop.example',
        sendEmail: async (message) => emails.push(message),
        roles: { clerk: ['invoices:read'], manager: ['invoices:*'], admin: ['*'] },
        ...auth,
      },
    });

    const start = async (auth) => {
      app = new BunHTTPServer({
        projectRoot: root,
        configPath: false,
        config: config(auth),
        port: 0,
        hostname: '127.0.0.1',
        logger: {
          info() {},
          warn() {},
          error() {},
          child() {
            return this;
          },
        },
      });
      await app.start();
      base = `http://127.0.0.1:${app.server.port}`;
    };

    /** A browser at its own address, keeping its cookie. */
    const browser = (ip = `198.51.${Math.floor(++counter / 250)}.${counter % 250}`) => {
      const self = {
        ip,
        cookie: null,
        async send(method, path, body, headers = {}) {
          const response = await Bun.fetch(`${base}${path}`, {
            method,
            redirect: 'manual',
            headers: {
              'X-Forwarded-For': self.ip,
              Cookie: [self.cookie, self.device].filter(Boolean).join('; '),
              ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
              ...headers,
            },
            body: body === undefined ? undefined : JSON.stringify(body),
          });
          const set = response.headers.getSetCookie().find((c) => c.includes('session_id='));
          if (set) {
            self.cookie = set.split(';')[0];
            self.setCookie = set;
          }
          const device = response.headers.getSetCookie().find((c) => c.includes('known_device='));
          self.device = device?.split(';')[0] ?? self.device;
          const text = await response.text();
          let data = text;
          try {
            data = JSON.parse(text);
          } catch {
            // not JSON
          }
          return { status: response.status, data, headers: response.headers };
        },
        post: (path, body = {}, headers) => self.send('POST', `/api/auth/${path}`, body, headers),
        get: (path) => self.send('GET', `/api/auth/${path}`),
      };
      return self;
    };

    const person = () => {
      const id = crypto.randomUUID().slice(0, 8);
      return {
        email: `p${id}@example.com`,
        username: `u${id}`,
        full_name: 'Test Person',
        password: PASSWORD,
      };
    };

    const signUp = async () => {
      const details = person();
      const client = browser();
      const { status, data } = await client.post('register', details);
      expect(status).toBe(201);
      return { ...details, client, id: data.user.id };
    };

    const lastEmail = async (type, to) => {
      for (let i = 0; i < 100; i++) {
        const found = emails.findLast((m) => m.type === type && m.to === to);
        if (found) {
          return found;
        }
        await Bun.sleep(10);
      }
      return null;
    };
    const tokenIn = (email) => new URL(email.url).hash.replace('#token=', '');

    const verifyEmail = async (user) => {
      const token = tokenIn(await lastEmail('verify-email', user.email));
      expect((await browser().post('email/verify', { token })).status).toBe(200);
    };

    const enableTwoFactor = async (user) => {
      await verifyEmail(user);
      const setup = await user.client.post('mfa/setup', { password: user.password });
      expect(setup.status).toBe(200);
      const secret = fromBase32(setup.data.secret);
      const step = Math.floor(Date.now() / 30_000);
      const enabled = await user.client.post('mfa/enable', { code: totpCode(secret, step - 1) });
      expect(enabled.status).toBe(200);
      return { secret, step, recovery: enabled.data.recovery_codes, setup: setup.data };
    };

    beforeAll(async () => {
      await closeConnections();
      if (url) {
        process.env.DATABASE_URL = url;
      } else {
        delete process.env.DATABASE_URL;
      }
      process.env.AUTH_SECRET = 'a test secret that is long enough to use';
      mkdirSync(join(root, 'pages/api'), { recursive: true });
      const route = (file, body) =>
        writeFileSync(
          join(root, 'pages', file),
          `import { requireUser, requirePermission } from ${JSON.stringify(AUTH)};\n${body}`
        );
      route(
        'api/approve.js',
        "export async function POST(c) { const u = await requirePermission(c, 'invoices:approve'); return Response.json({ by: u.id }); }"
      );
      route(
        'api/pay.js',
        'export async function POST(c) { await requireUser(c, { mfa: true, recentMinutes: 5 }); return Response.json({ paid: true }); }'
      );
      route(
        'api/careless.js',
        'export async function POST(c) { await requireUser(c); return Response.json({ reached: true }); }'
      );
      route(
        'private.js',
        "export default async function (c) { await requireUser(c); return '<p>secret</p>'; }"
      );
      await start();
    });

    afterAll(async () => {
      await app.stop();
      await closeConnections();
      for (const [key, value] of [
        ['DATABASE_URL', saved.url],
        ['AUTH_SECRET', saved.secret],
      ]) {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }
      configureAuth();
      rmSync(root, { recursive: true, force: true });
    });

    // ── Brute force ────────────────────────────────────────────

    it('stops guessing one password, even with the right one, and says when to retry', async () => {
      const user = await signUp();
      const attacker = browser();
      const statuses = [];
      for (let i = 0; i < 6; i++) {
        statuses.push(
          (await attacker.post('login', { email: user.email, password: `guess number ${i}` }))
            .status
        );
      }
      expect(statuses).toEqual([401, 401, 401, 401, 401, 429]);
      const blocked = await attacker.post('login', user);
      expect(blocked.status).toBe(429);
      expect(Number(blocked.headers.get('Retry-After'))).toBeGreaterThan(0);
      // The owner, somewhere else, is not locked out
      expect((await browser().post('login', user)).status).toBe(200);
      expect((await readAudit({ userId: user.id, event: 'login.blocked' })).length).toBe(1);
    });

    it('stops guesses sent all at once', async () => {
      const user = await signUp();
      const attacker = browser();
      const results = await Promise.all(
        Array.from({ length: 30 }, (_, i) =>
          attacker.post('login', { email: user.email, password: `parallel guess ${i}` })
        )
      );
      expect(results.filter((r) => r.status === 401).length).toBe(5);
      expect(results.filter((r) => r.status === 429).length).toBe(25);
    });

    it('is not fooled by a forged X-Forwarded-For', async () => {
      const user = await signUp();
      const attacker = browser();
      const real = attacker.ip;
      const statuses = [];
      for (let i = 0; i < 6; i++) {
        attacker.ip = `10.0.0.${i}, ${real}`; // what the proxy passes on
        statuses.push(
          (await attacker.post('login', { email: user.email, password: 'wrong guess' })).status
        );
      }
      expect(statuses.at(-1)).toBe(429);
    });

    it('limits a botnet guessing one account, and a reset lifts the block', async () => {
      await app.stop();
      await start({ limits: { account: { max: 4, windowMs: 60_000 } } });
      const user = await signUp();
      for (let i = 0; i < 4; i++) {
        expect(
          (await browser().post('login', { email: user.email, password: 'botnet guess' })).status
        ).toBe(401);
      }
      expect((await browser().post('login', user)).status).toBe(429);
      // The owner's own browser still gets in, but gives a thief few guesses
      expect((await user.client.post('login', user)).status).toBe(200);
      const thief = browser();
      thief.device = user.client.device;
      const guesses = [];
      for (let i = 0; i < 6; i++) {
        guesses.push(
          (await thief.post('login', { email: user.email, password: 'thief guess' })).status
        );
      }
      expect(guesses).toEqual([401, 401, 401, 401, 401, 429]);
      const owner = browser();
      await owner.post('password/forgot', { email: user.email });
      const token = tokenIn(await lastEmail('reset-password', user.email));
      expect(
        (await owner.post('password/reset', { token, password: 'a new long phrase' })).status
      ).toBe(200);
      expect(
        (await browser().post('login', { email: user.email, password: 'a new long phrase' })).status
      ).toBe(200);
      await app.stop();
      await start();
    });

    it('limits one address trying many accounts', async () => {
      await app.stop();
      await start({ limits: { address: { max: 3, windowMs: 60_000 } } });
      const attacker = browser();
      const statuses = [];
      for (let i = 0; i < 4; i++) {
        statuses.push(
          (
            await attacker.post('login', {
              email: `nobody${i}@example.com`,
              password: 'Spring2026!',
            })
          ).status
        );
      }
      expect(statuses).toEqual([401, 401, 401, 429]);
      await app.stop();
      await start();
    });

    it('answers the same for accounts that do and do not exist', async () => {
      const user = await signUp();
      const real = await browser().post('login', { email: user.email, password: 'wrong password' });
      const fake = await browser().post('login', {
        email: 'ghost@example.com',
        password: 'wrong password',
      });
      expect(fake.status).toBe(real.status);
      expect(fake.data).toEqual(real.data);
      const forgotReal = await browser().post('password/forgot', { email: user.email });
      const forgotFake = await browser().post('password/forgot', { email: 'ghost@example.com' });
      expect(forgotFake.data).toEqual(forgotReal.data);

      const time = async (email) => {
        const started = performance.now();
        await browser().post('login', { email, password: 'wrong password' });
        return performance.now() - started;
      };
      const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
      const known = [];
      const unknown = [];
      for (let i = 0; i < 5; i++) {
        known.push(await time(user.email));
        unknown.push(await time(`ghost${i}@example.com`));
      }
      // Without a decoy check the second would be tens of times faster
      expect(median(unknown)).toBeGreaterThan(median(known) * 0.5);
    });

    it('answers odd passwords as fast for real accounts as for missing ones', async () => {
      const user = await signUp();
      for (const password of [1, 'x'.repeat(5000)]) {
        for (const email of [user.email, 'ghost@example.com']) {
          const started = performance.now();
          expect((await browser().post('login', { email, password })).status).toBe(401);
          expect(performance.now() - started).toBeLessThan(100);
        }
      }
    });

    // ── Things happening at the same moment ────────────────────

    /** Keep logging in with the old password while `change` runs. */
    const loginDuring = async (user, change) => {
      const clients = [];
      const logins = [];
      const changing = change();
      for (let i = 0; i < 12; i++) {
        const client = browser();
        clients.push(client);
        logins.push(client.post('login', user));
        await Bun.sleep(50);
      }
      await Promise.all([changing, ...logins]);
      return clients;
    };

    it('ends a login that was under way when the password changed', async () => {
      const user = await signUp();
      const clients = await loginDuring(user, () =>
        user.client.post('password', {
          current_password: PASSWORD,
          new_password: 'a new long phrase',
        })
      );
      for (const client of clients) {
        expect((await client.get('me')).status).toBe(401);
      }
      expect((await user.client.get('me')).status).toBe(200);
    });

    it('ends a password-only login that was under way when two-factor was turned on', async () => {
      const user = await signUp();
      const clients = await loginDuring(user, () => enableTwoFactor(user));
      for (const client of clients) {
        expect((await client.get('me')).status).toBe(401);
      }
    });

    it('never lets an old password undo a reset', async () => {
      const user = await signUp();
      await browser().post('password/forgot', { email: user.email });
      const token = tokenIn(await lastEmail('reset-password', user.email));
      const change = (new_password) =>
        user.client.post('password', { current_password: PASSWORD, new_password });
      const results = await Promise.all([
        change('attacker phrase one'),
        change('attacker phrase two'),
        browser().post('password/reset', { token, password: 'the owner phrase' }),
      ]);
      expect(results.filter((r) => r.status === 200).length).toBe(1);
      const winner = ['attacker phrase one', 'attacker phrase two', 'the owner phrase'][
        results.findIndex((r) => r.status === 200)
      ];
      expect((await browser().post('login', { email: user.email, password: winner })).status).toBe(
        200
      );
    });

    // ── SQL injection and odd input ────────────────────────────

    it('treats SQL in any field as text', async () => {
      const user = await signUp();
      for (const evil of ["' OR '1'='1", `${user.email}' --`, "x'; DROP TABLE users; --"]) {
        expect((await browser().post('login', { email: evil, password: evil })).status).toBe(401);
        expect(
          (await browser().post('password/reset', { token: evil, password: 'a new long phrase' }))
            .status
        ).toBe(400);
        const client = browser();
        client.cookie = `__Host-session_id=${encodeURIComponent(evil)}`;
        expect((await client.get('me')).status).toBe(401);
      }
      expect((await browser().post('login', user)).status).toBe(200);
    });

    it('refuses values that are not text', async () => {
      const user = await signUp();
      for (const odd of [{ $ne: null }, ['a'], 1, true]) {
        expect((await browser().post('login', { email: user.email, password: odd })).status).toBe(
          401
        );
        expect((await browser().post('login', { email: odd, password: PASSWORD })).status).toBe(
          401
        );
        expect((await browser().post('register', { ...person(), email: odd })).status).toBe(400);
        expect((await browser().post('register', { ...person(), full_name: odd })).status).toBe(
          400
        );
        expect(
          (await browser().post('password/reset', { token: odd, password: 'a new long phrase' }))
            .status
        ).toBe(400);
      }
      expect(
        (await browser().post('login', { email: user.email, password: 'x'.repeat(2_000_000) }))
          .status
      ).toBe(401);
      expect(
        (await browser().post('login', { email: 'a\u0000@example.com', password: PASSWORD })).status
      ).toBe(401);
      expect(
        (await browser().post('register', { ...person(), email: 'a\u0000@example.com' })).status
      ).toBe(400);
      expect(
        (await browser().post('register', { ...person(), full_name: 'a\u0000b' })).status
      ).toBe(400);
    });

    it('does not let sign-up set a role or an id', async () => {
      const client = browser();
      const { data } = await client.post('register', {
        ...person(),
        role: 'admin',
        roles: ['admin'],
        id: 1,
        permissions: ['*'],
      });
      expect(data.user.roles).toEqual([]);
      expect(data.user.permissions).toEqual([]);
      expect((await client.send('POST', '/api/approve', {})).status).toBe(403);
    });

    // ── Sessions ───────────────────────────────────────────────

    it('stores only hashes of tokens, and hardens the cookie', async () => {
      const user = await signUp();
      const token = user.client.cookie.split('=')[1];
      for (const table of ['auth_sessions', 'auth_tokens', 'auth_audit', 'users']) {
        expect(JSON.stringify(await database().query(`SELECT * FROM ${table}`))).not.toContain(
          token
        );
      }
      expect(user.client.setCookie).toStartWith('__Host-session_id=');
      for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) {
        expect(user.client.setCookie).toContain(flag);
      }
      const me = await user.client.get('me');
      expect(me.headers.get('Cache-Control')).toBe('no-store');
      expect(JSON.stringify(me.data)).not.toMatch(/password|argon2|totp_secret/);
    });

    it('ignores a session cookie planted before login or by a subdomain', async () => {
      const user = await signUp();
      const victim = browser();
      victim.cookie = '__Host-session_id=planted-by-attacker';
      await victim.post('login', user);
      expect(victim.cookie).not.toContain('planted-by-attacker');
      const tossed = browser();
      tossed.cookie = victim.cookie.replace('__Host-', '');
      expect((await tossed.get('me')).status).toBe(401);
    });

    it('ends sessions on logout, expiry, idling and refresh', async () => {
      const user = await signUp();
      const old = { ...user.client };
      const stolen = browser();
      stolen.cookie = old.cookie;
      expect((await user.client.post('refresh')).status).toBe(200);
      expect((await stolen.get('me')).status).toBe(401);
      expect((await user.client.get('me')).status).toBe(200);

      stolen.cookie = user.client.cookie;
      await user.client.post('logout');
      expect((await stolen.get('me')).status).toBe(401);

      for (const column of ['expires_at', 'last_seen_at']) {
        const client = browser();
        await client.post('login', user);
        await database()
          .table('auth_sessions')
          .where('user_id', user.id)
          .update({ [column]: 1 });
        expect((await client.get('me')).status).toBe(401);
      }
    });

    it('lists devices and logs one out, but never someone else’s', async () => {
      const user = await signUp();
      const phone = browser();
      await phone.post('login', user);
      const { data } = await user.client.get('sessions');
      expect(data.sessions.length).toBe(2);
      const other = data.sessions.find((session) => !session.current);
      const stranger = await signUp();
      expect((await stranger.client.send('DELETE', `/api/auth/sessions/${other.id}`)).status).toBe(
        404
      );
      expect((await phone.get('me')).status).toBe(200);
      expect((await user.client.send('DELETE', `/api/auth/sessions/${other.id}`)).status).toBe(200);
      expect((await phone.get('me')).status).toBe(401);
    });

    it('blocks requests from other sites', async () => {
      const user = await signUp();
      const crossSite = { 'Sec-Fetch-Site': 'cross-site', Origin: 'https://evil.example' };
      expect((await user.client.post('logout-all', {}, crossSite)).status).toBe(403);
      expect((await user.client.post('login', user, { 'Content-Type': 'text/plain' })).status).toBe(
        415
      );
      expect((await user.client.get('me')).status).toBe(200);
    });

    // ── Passwords and email links ──────────────────────────────

    it('refuses weak passwords', async () => {
      const details = person();
      for (const weak of [
        'short',
        'Password123!',
        'qwertyuiop',
        '1234567890',
        'aaaaaaaaaa',
        'Tanzania2026',
        `${details.username}1`,
      ]) {
        const { status, data } = await browser().post('register', { ...details, password: weak });
        expect([weak, status, data.code]).toEqual([weak, 400, 'WEAK_PASSWORD']);
      }
    });

    it('sends reset links to the configured site, whatever the Host header says', async () => {
      const user = await signUp();
      await browser().post(
        'password/forgot',
        { email: user.email },
        {
          Host: 'evil.example',
          'X-Forwarded-Host': 'evil.example',
        }
      );
      const email = await lastEmail('reset-password', user.email);
      expect(email.url).toStartWith('https://shop.example/reset-password#token=');
      expect(email.text).not.toContain('evil.example');
    });

    it('resets a password once, logs every device out, and keeps the old link dead', async () => {
      const user = await signUp();
      await browser().post('password/forgot', { email: user.email });
      const token = tokenIn(await lastEmail('reset-password', user.email));
      expect(JSON.stringify(await database().query('SELECT * FROM auth_tokens'))).not.toContain(
        token
      );

      const tries = await Promise.all(
        ['first long phrase', 'second long phrase'].map((password) =>
          browser().post('password/reset', { token, password })
        )
      );
      expect(tries.map((r) => r.status).sort()).toEqual([200, 400]);
      expect(
        (await browser().post('password/reset', { token, password: 'third long phrase' })).status
      ).toBe(400);
      expect((await user.client.get('me')).status).toBe(401);
      expect((await browser().post('login', user)).status).toBe(401);
      expect(await lastEmail('password-changed', user.email)).not.toBeNull();
    });

    it('refuses an expired reset link', async () => {
      const user = await signUp();
      await browser().post('password/forgot', { email: user.email });
      const token = tokenIn(await lastEmail('reset-password', user.email));
      await database().table('auth_tokens').where('user_id', user.id).update({ expires_at: 1 });
      expect(
        (await browser().post('password/reset', { token, password: 'a new long phrase' })).status
      ).toBe(400);
    });

    it('does not flood a mailbox', async () => {
      const user = await signUp();
      for (let i = 0; i < 6; i++) {
        expect((await browser().post('password/forgot', { email: user.email })).status).toBe(200);
      }
      await Bun.sleep(100);
      expect(
        emails.filter((m) => m.to === user.email && m.type === 'reset-password').length
      ).toBeLessThanOrEqual(3);
    });

    it('needs the current password to change it, and logs other devices out', async () => {
      const user = await signUp();
      const phone = browser();
      await phone.post('login', user);
      const change = (current_password) =>
        user.client.post('password', { current_password, new_password: 'a new long phrase' });
      expect((await change('wrong')).status).toBe(401);
      expect((await change(PASSWORD)).status).toBe(200);
      expect((await user.client.get('me')).status).toBe(200);
      expect((await phone.get('me')).status).toBe(401);
    });

    it('hides existing accounts at sign-up when emails must be verified', async () => {
      const user = await signUp();
      await app.stop();
      await start({ requireVerifiedEmail: true });
      const fresh = person();
      const isNew = await browser().post('register', fresh);
      const taken = await browser().post('register', {
        ...person(),
        email: user.email.toUpperCase(),
      });
      expect([isNew.status, taken.status]).toEqual([202, 202]);
      expect(taken.data).toEqual(isNew.data);
      expect(await lastEmail('account-exists', user.email)).not.toBeNull();

      // A taken username must not show whether the sign-up before it was real
      const probe = await browser().post('register', { ...person(), username: fresh.username });
      expect(probe.data).toEqual(isNew.data);
      expect(probe.status).toBe(202);

      // Sign-ups with someone's address do not use up their reset emails
      for (let i = 0; i < 4; i++) {
        await browser().post('register', { ...person(), email: user.email });
      }
      await browser().post('password/forgot', { email: user.email });
      expect(await lastEmail('reset-password', user.email)).not.toBeNull();

      expect((await browser().post('login', fresh)).data.code).toBe('EMAIL_NOT_VERIFIED');
      const token = tokenIn(await lastEmail('verify-email', fresh.email));
      expect((await browser().post('email/verify', { token })).status).toBe(200);
      expect((await browser().post('email/verify', { token })).status).toBe(400);
      expect((await browser().post('login', fresh)).status).toBe(200);
      await app.stop();
      await start();
    });

    // ── Two-factor ─────────────────────────────────────────────

    it('needs the second factor, once per code', async () => {
      const user = await signUp();
      const { secret, step, recovery, setup } = await enableTwoFactor(user);
      const stored = await database().table('auth_security').where('user_id', user.id).first();
      expect(stored.totp_secret).not.toContain(setup.secret);
      expect(
        JSON.stringify(await database().query('SELECT * FROM auth_recovery_codes'))
      ).not.toContain(recovery[0]);

      const phone = browser();
      const first = await phone.post('login', user);
      expect(first.data.mfaRequired).toBe(true);
      expect(first.data.user).toBeUndefined();
      expect(phone.cookie).toBeNull();

      const verify = (code, challenge = first.data.challenge) =>
        phone.post('login/verify', { challenge, code });
      expect((await verify(totpCode(secret, step + 5))).status).toBe(401);
      const code = totpCode(secret, step);
      expect((await verify(code)).status).toBe(200);
      expect((await phone.get('me')).data.user.mfa_enabled).toBe(true);

      // Someone who saw that code cannot use it again
      const thief = browser();
      const second = await thief.post('login', user);
      expect(
        (await thief.post('login/verify', { challenge: second.data.challenge, code })).status
      ).toBe(401);
      // A recovery code works once
      const use = () =>
        thief.post('login/verify', {
          challenge: second.data.challenge,
          code: recovery[0].toLowerCase(),
        });
      expect((await use()).status).toBe(200);
      const third = await browser().post('login', user);
      expect(
        (
          await browser().post('login/verify', {
            challenge: third.data.challenge,
            code: recovery[0],
          })
        ).status
      ).toBe(401);
    });

    it('does not let a stranger put two-factor on an address they do not own', async () => {
      const squatter = await signUp();
      const { status, data } = await squatter.client.post('mfa/setup', { password: PASSWORD });
      expect([status, data.code]).toEqual([403, 'EMAIL_NOT_VERIFIED']);
    });

    it('limits guesses at the second factor across addresses and challenges', async () => {
      const user = await signUp();
      await enableTwoFactor(user);
      const statuses = [];
      for (let i = 0; i < 6; i++) {
        const attacker = browser();
        const { data } = await attacker.post('login', user);
        statuses.push(
          (await attacker.post('login/verify', { challenge: data.challenge, code: '000000' }))
            .status
        );
      }
      expect(statuses).toEqual([401, 401, 401, 401, 401, 429]);
    });

    it('keeps two-factor on through a password reset, and needs both to turn it off', async () => {
      const user = await signUp();
      const { recovery } = await enableTwoFactor(user);
      await browser().post('password/forgot', { email: user.email });
      const token = tokenIn(await lastEmail('reset-password', user.email));
      const reset = await browser().post('password/reset', {
        token,
        password: 'a new long phrase',
      });
      expect(reset.status).toBe(200);
      const client = browser();
      const login = await client.post('login', {
        email: user.email,
        password: 'a new long phrase',
      });
      expect(login.data.mfaRequired).toBe(true);
      await client.post('login/verify', { challenge: login.data.challenge, code: recovery[0] });
      const off = (password, code) => client.post('mfa/disable', { password, code });
      expect((await off('a new long phrase', '000000')).status).toBe(401);
      expect((await off('wrong', recovery[1])).status).toBe(401);
      expect((await off('a new long phrase', recovery[1])).status).toBe(200);
      expect((await client.get('me')).data.user.mfa_enabled).toBe(false);
    });

    // ── Roles ──────────────────────────────────────────────────

    it('allows only what a role permits, and a change applies at once', async () => {
      const user = await signUp();
      const approve = () => user.client.send('POST', '/api/approve', {});
      expect((await browser().send('POST', '/api/approve', {})).status).toBe(401);
      expect((await approve()).status).toBe(403);
      await assignRole(user.id, 'clerk');
      expect((await approve()).status).toBe(403);
      await assignRole(user.id, 'manager');
      expect((await approve()).data).toEqual({ by: user.id });
      await disableUser(user.id);
      expect((await approve()).status).toBe(401);
      expect((await browser().post('login', user)).data.code).toBe('ACCOUNT_DISABLED');
      await enableUser(user.id);
      expect((await browser().post('login', user)).status).toBe(200);
    });

    it('stops people giving out permissions they do not have', async () => {
      const role = `r${crypto.randomUUID().slice(0, 8)}`;
      const by = { permissions: ['invoices:*', 'roles:manage'] };
      const user = await signUp();
      await expect(assignRole(user.id, 'admin', { by })).rejects.toThrow('do not have');
      await expect(defineRole(role, ['*'], { by })).rejects.toThrow('do not have');
      for (const nobody of [null, undefined]) {
        await expect(assignRole(user.id, 'clerk', { by: nobody })).rejects.toThrow('do not have');
        await expect(removeRole(user.id, 'clerk', { by: nobody })).rejects.toThrow('do not have');
      }
      await expect(defineRole('admin', ['invoices:read'])).rejects.toThrow('africode.config.js');
      await expect(assignRole(user.id, 'constructor')).rejects.toThrow('no role');
      await defineRole(role, ['invoices:approve'], { by });
      await assignRole(user.id, role, { by });
      expect((await user.client.send('POST', '/api/approve', {})).status).toBe(200);
      await defineRole(role, ['invoices:read']);
      expect((await user.client.send('POST', '/api/approve', {})).status).toBe(403);
    });

    it('can ask for two-factor and a fresh password before a payment', async () => {
      const user = await signUp();
      const pay = () => user.client.send('POST', '/api/pay', {});
      expect((await pay()).data.code).toBe('MFA_REQUIRED');
      await enableTwoFactor(user);
      expect((await pay()).data).toEqual({ paid: true });
      await database().table('auth_sessions').where('user_id', user.id).update({ password_at: 1 });
      expect((await pay()).data.code).toBe('PASSWORD_REQUIRED');
      expect((await user.client.post('confirm', { password: 'wrong' })).status).toBe(401);
      await user.client.post('confirm', { password: PASSWORD });
      expect((await pay()).status).toBe(200);
    });

    it('protects pages, and routes that ignore the result', async () => {
      const visitor = browser();
      expect((await visitor.send('POST', '/api/careless', {})).status).toBe(401);
      const page = await visitor.send('GET', '/private');
      expect(page.status).toBe(401);
      expect(JSON.stringify(page.data)).not.toContain('secret');
      await app.stop();
      await start({ pages: { login: '/login' } });
      const redirected = await browser().send('GET', '/private');
      expect(redirected.status).toBe(303);
      expect(redirected.headers.get('Location')).toBe('/login');
      await app.stop();
      await start();
    });

    it('can close public sign-up', async () => {
      await app.stop();
      await start({ registration: false });
      expect((await browser().post('register', person())).status).toBe(403);
      await app.stop();
      await start();
    });
  });
}

it('refuses settings that would lock everyone out', () => {
  expect(() => configureAuth({ requireVerifiedEmail: true })).toThrow('sendEmail');
  expect(() => configureAuth({ sendEmail: async () => {} })).toThrow('APP_URL');
});

it('never lets a mistake in a limit switch it off', () => {
  configureAuth({ limits: { login: { windowMs: 1000 }, account: { max: 9 } } });
  expect(authSettings().limits.login).toEqual({ max: 5, windowMs: 1000 });
  expect(authSettings().limits.account).toEqual({ max: 9, windowMs: 3_600_000 });
  for (const max of [0, -1, '5', NaN, Infinity, null]) {
    expect(() => configureAuth({ limits: { login: { max } } })).toThrow('limits.login.max');
  }
  configureAuth();
});
