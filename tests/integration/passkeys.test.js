/**
 * Passkeys, and attacks on them, over real HTTP. Runs on SQLite, and also on
 * PostgreSQL when TEST_DATABASE_URL points at a disposable database.
 */
import { afterAll, beforeAll, describe, expect, it, setDefaultTimeout } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { BunHTTPServer } from '../../core/bun-runtime.js';
import {
  addPasskey as addPasskeyTo,
  clearMfa,
  configureAuth,
  confirmWithPasskey,
  disableUser,
  endAllSessions,
  getSession,
  listPasskeys,
  readAudit,
  removePasskey,
  setPasskeyOnly,
} from '../../core/server/auth.js';
import { totpCode } from '../../core/server/auth/crypto.js';
import { passkeySite } from '../../core/server/auth/settings.js';
import { PasskeyRefused, readCbor } from '../../core/server/auth/webauthn.js';
import { closeConnections, database } from '../../core/sql.js';
import { SoftwarePasskey, cbor } from '../helpers/software-passkey.js';

const AUTH = resolve(import.meta.dir, '../../core/server/auth.js');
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

describe('reading passkey data', () => {
  it('reads what devices write', () => {
    const value = new Map([
      [1, 2],
      [-257, Buffer.from('bytes')],
      ['text', new Map([['n', 300]])],
    ]);
    const bytes = cbor(value);
    expect(readCbor(bytes)).toEqual([value, bytes.length]);
  });

  it('refuses broken or hostile data instead of crashing', () => {
    const hostile = [
      '', // nothing
      '58', // length missing
      '5affffffff', // 4 GB of bytes promised
      '9affffffff', // 4 billion items promised
      'bf0102ff', // open-ended map
      'a201020102', // the same key twice
      'a1810102', // a list as a key
      '1b0000000000000001', // 64-bit number
      'f97e00', // floating point
      '81'.repeat(50) + '00', // nested 50 deep
    ];
    for (const hex of hostile) {
      expect(() => readCbor(Buffer.from(hex, 'hex'))).toThrow(PasskeyRefused);
    }
  });
});

describe('which site passkeys belong to', () => {
  const site = (auth, options) => {
    configureAuth(auth, options);
    return passkeySite();
  };

  it('comes from the settings', () => {
    const { rpId, isOurOrigin } = site({ baseUrl: 'https://app.duka.example/start' });
    expect(rpId).toBe('app.duka.example');
    expect(isOurOrigin('https://app.duka.example')).toBe(true);
    for (const other of [
      'http://app.duka.example',
      'https://duka.example',
      'https://app.duka.example.evil.example',
      'https://app.duka.example:8443',
      'http://localhost:3000',
      'null',
    ]) {
      expect(isOurOrigin(other)).toBe(false);
    }
  });

  it('can be shared between subdomains', () => {
    const { rpId, isOurOrigin } = site({
      baseUrl: 'https://app.duka.example',
      passkeys: { rpId: 'duka.example', origins: ['https://pos.duka.example'] },
    });
    expect(rpId).toBe('duka.example');
    expect(isOurOrigin('https://pos.duka.example')).toBe(true);
    expect(isOurOrigin('https://other.duka.example')).toBe(false);
  });

  it('accepts any port on localhost in development only', () => {
    expect(site({}, { dev: true }).isOurOrigin('http://localhost:4321')).toBe(true);
    expect(site({}, { dev: true }).isOurOrigin('http://localhost.evil.example')).toBe(false);
    expect(site({ baseUrl: 'http://localhost:3000' }).isOurOrigin('http://localhost:4321')).toBe(
      false
    );
  });

  it('refuses settings that could not work', () => {
    const baseUrl = 'https://duka.example';
    expect(() => configureAuth({ baseUrl, passkeys: { rpId: 'uka.example' } })).toThrow('rpId');
    expect(() => configureAuth({ baseUrl, passkeys: { origins: ['duka.example'] } })).toThrow(
      'origins'
    );
    for (const bad of [undefined, 'http://duka.example', 'https://192.168.1.5']) {
      expect(() => site({ baseUrl: bad })).toThrow('not available');
    }
  });
});

for (const [name, url] of targets) {
  describe(`passkeys on ${name}`, () => {
    const saved = { url: process.env.DATABASE_URL, secret: process.env.AUTH_SECRET };
    const root = mkdtempSync(join(tmpdir(), 'africode-passkeys-'));
    const emails = [];
    let app;
    let base;
    let counter = 0;

    beforeAll(async () => {
      await closeConnections();
      if (url) {
        process.env.DATABASE_URL = url;
      } else {
        delete process.env.DATABASE_URL;
      }
      process.env.AUTH_SECRET = 'a test secret that is long enough to use';
      mkdirSync(join(root, 'pages/api'), { recursive: true });
      const route = (file, options) =>
        writeFileSync(
          join(root, 'pages/api', file),
          `import { requireUser } from ${JSON.stringify(AUTH)};
           export async function POST(c) { await requireUser(c, ${options}); return Response.json({ ok: true }); }`
        );
      route('mfa.js', '{ mfa: true }');
      route('pay.js', '{ passkey: true, recentMinutes: 5 }');
      const logger = { info() {}, warn() {}, error() {}, child: () => logger };
      app = new BunHTTPServer({
        projectRoot: root,
        configPath: false,
        port: 0,
        hostname: '127.0.0.1',
        logger,
        config: {
          security: { trustProxy: true, rateLimit: false },
          auth: {
            endpoints: true,
            baseUrl: 'https://shop.example',
            sendEmail: async (message) => emails.push(message),
          },
        },
      });
      await app.start();
      base = `http://127.0.0.1:${app.server.port}`;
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
      rmSync(root, { recursive: true, force: true });
      configureAuth({}, { dev: true });
    });

    const browser = () => {
      const ip = `203.0.${Math.floor(++counter / 250)}.${counter % 250}`;
      const cookies = new Map();
      const send = async (method, path, body) => {
        const response = await Bun.fetch(`${base}/api/${path}`, {
          method,
          headers: {
            'X-Forwarded-For': ip,
            Cookie: [...cookies].map((pair) => pair.join('=')).join('; '),
            'Content-Type': 'application/json',
          },
          body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
        });
        for (const cookie of response.headers.getSetCookie()) {
          const [key, value] = cookie.split(';')[0].split('=');
          cookies.set(key, value);
        }
        return { status: response.status, ...(await response.json()) };
      };
      return {
        cookies,
        post: (path, body) => send('POST', `auth/${path}`, body),
        get: (path) => send('GET', `auth/${path}`),
        remove: (path) => send('DELETE', `auth/${path}`),
        call: (path) => send('POST', path),
      };
    };

    const tokenFrom = async (type, to) => {
      for (let i = 0; i < 100; i++) {
        const found = emails.findLast((m) => m.type === type && m.to === to);
        if (found) {
          return new URL(found.url).hash.replace('#token=', '');
        }
        await Bun.sleep(10);
      }
      throw new Error(`no ${type} email`);
    };

    const signUp = async ({ verified = true } = {}) => {
      const id = crypto.randomUUID().slice(0, 8);
      const user = { email: `k${id}@example.com`, username: `k${id}`, password: PASSWORD };
      const client = browser();
      const result = await client.post('register', { ...user, full_name: 'Test Person' });
      expect(result.status).toBe(201);
      if (verified) {
        const token = await tokenFrom('verify-email', user.email);
        expect((await client.post('email/verify', { token })).status).toBe(200);
      }
      return { ...user, client, id: result.user.id };
    };

    /** Being logged in is not enough to change how an account logs in. */
    const prove = async (client, code) =>
      expect((await client.post('confirm', { password: PASSWORD, code })).status).toBe(200);

    const addPasskey = async (client, options, label = 'Phone') => {
      const device = new SoftwarePasskey(options);
      const start = await client.post('passkeys/options');
      expect(start.status).toBe(200);
      const saved_ = await client.post('passkeys', {
        credential: device.create(start.options),
        name: label,
      });
      expect(saved_.status).toBe(201);
      device.passkey = saved_.passkey;
      return device;
    };

    const withPasskey = async (options) => {
      const user = await signUp();
      await prove(user.client);
      return { ...user, device: await addPasskey(user.client, options) };
    };

    const loginWith = async (device, lies, client = browser()) => {
      const { options } = await client.post('passkeys/login/options');
      return {
        client,
        ...(await client.post('passkeys/login', { credential: device.get(options, lies) })),
      };
    };

    const confirmWith = async (device, client) => {
      const { options } = await client.post('passkeys/confirm/options');
      return client.post('confirm', { credential: device.get(options) });
    };

    const turnOnPasskeyOnly = async (user) => {
      expect((await confirmWith(user.device, user.client)).status).toBe(200);
      const result = await user.client.post('passkeys/only', { enabled: true });
      expect(result.status).toBe(200);
      return result.recovery_codes;
    };

    /** Make every login of a user old enough to need confirming again. */
    const ageSessions = (user) =>
      database().run(
        'UPDATE auth_sessions SET password_at = ?, proved_at = ?, passkey_at = NULL WHERE user_id = ?',
        [Date.now() - 3_600_000, Date.now() - 3_600_000, user.id]
      );

    // ── What should work ───────────────────────────────────────

    it('logs in with every kind of key, without an email or password', async () => {
      for (const algorithm of [-7, -8, -257]) {
        const user = await withPasskey({ algorithm });
        const { status, user: found, client } = await loginWith(user.device);
        expect([status, found.id]).toEqual([200, user.id]);
        expect((await client.get('me')).user.email).toBe(user.email);
        expect((await client.call('mfa')).status).toBe(200);
        expect((await client.call('pay')).status).toBe(200);
      }
    });

    it('lists, names and removes passkeys', async () => {
      const user = await withPasskey();
      await addPasskey(user.client, {}, '  Laptop\u0000  ');
      const { passkeys } = await user.client.get('passkeys');
      expect(passkeys.map((p) => p.name).sort()).toEqual(['Laptop', 'Phone']);
      expect(JSON.stringify(passkeys)).not.toContain('public_key');
      expect((await user.client.remove(`passkeys/${user.device.passkey.id}`)).status).toBe(200);
      const gone = await loginWith(user.device);
      expect([gone.status, gone.code]).toEqual([401, 'UNKNOWN_PASSKEY']);
      expect(emails.filter((m) => m.to === user.email).map((m) => m.type)).toEqual([
        'verify-email',
        'passkey-added',
        'passkey-added',
        'passkey-removed',
      ]);
    });

    it('keeps one identity per person, so devices do not list them twice', async () => {
      const user = await signUp();
      await prove(user.client);
      const first = await user.client.post('passkeys/options');
      const device = await addPasskey(user.client);
      const second = await user.client.post('passkeys/options');
      expect(second.options.user.id).toBe(first.options.user.id);
      expect(second.options.excludeCredentials.map((c) => c.id)).toEqual([device.passkey.id]);
    });

    it('raises a password login when a passkey confirms it', async () => {
      const user = await withPasskey();
      expect((await user.client.call('pay')).code).toBe('PASSKEY_REQUIRED');
      expect((await user.client.call('mfa')).code).toBe('MFA_REQUIRED');
      expect((await user.client.post('confirm', { password: PASSWORD })).status).toBe(200);
      expect((await user.client.call('pay')).code).toBe('PASSKEY_REQUIRED');
      expect((await confirmWith(user.device, user.client)).status).toBe(200);
      expect((await user.client.call('pay')).status).toBe(200);
      expect((await user.client.call('mfa')).status).toBe(200);
    });

    // ── Forged and replayed answers ────────────────────────────

    it('refuses an answer made for a fake site', async () => {
      const user = await withPasskey();
      const lies = [
        { client: { origin: 'https://shop-example.evil.example' } },
        { client: { origin: 'https://shop.example.evil.example' } },
        { client: { origin: 'http://shop.example' } },
        { client: { origin: undefined } },
        { client: { crossOrigin: true } },
        { client: { topOrigin: 'https://evil.example' } },
        { client: { type: 'webauthn.create' } },
        { rpId: 'evil.example' },
      ];
      for (const lie of lies) {
        const { status, code, client } = await loginWith(user.device, lie);
        expect([status, code]).toEqual([401, 'INVALID_PASSKEY']);
        expect((await client.get('me')).status).toBe(401);
      }
    });

    it('needs the person, and the right key and account', async () => {
      const user = await withPasskey();
      const other = await withPasskey();
      const lies = [
        { flags: 0x19 }, // no fingerprint, face or PIN
        { flags: 0x1c }, // nobody touched it
        { flags: 0x15 }, // synced, yet unable to sync
        { flags: 0x05 }, // could sync when it was made, and now cannot
        { flags: 0x5d }, // promises a key that is not there
        { key: other.device.keys.privateKey },
        { handle: other.device.handle },
        { handle: null },
      ];
      for (const lie of lies) {
        const { status, code } = await loginWith(user.device, lie);
        expect([status, code]).toEqual([401, 'INVALID_PASSKEY']);
      }
      const swapped = await loginWith(user.device, { id: other.device.passkey.id });
      expect(swapped.code).toBe('INVALID_PASSKEY');
      expect((await loginWith(user.device)).status).toBe(200);
    });

    it('accepts each answer once, even sent many times at once', async () => {
      const user = await withPasskey();
      const { options } = await browser().post('passkeys/login/options');
      const credential = user.device.get(options);
      const results = await Promise.all(
        Array.from({ length: 10 }, () => browser().post('passkeys/login', { credential }))
      );
      expect(results.filter((r) => r.status === 200).length).toBe(1);
      expect(results.filter((r) => r.code === 'CHALLENGE_EXPIRED').length).toBe(9);
    });

    it('uses a challenge up even when the answer is wrong', async () => {
      const user = await withPasskey();
      const { options } = await browser().post('passkeys/login/options');
      const other = new SoftwarePasskey();
      const wrong = user.device.get(options, { key: other.keys.privateKey });
      expect((await browser().post('passkeys/login', { credential: wrong })).status).toBe(401);
      const right = user.device.get(options);
      expect((await browser().post('passkeys/login', { credential: right })).code).toBe(
        'CHALLENGE_EXPIRED'
      );
    });

    it('refuses old, invented and borrowed challenges', async () => {
      const user = await withPasskey();
      const { options } = await browser().post('passkeys/login/options');
      await database().run('UPDATE auth_challenges SET expires_at = ? WHERE purpose = ?', [
        Date.now() - 1,
        'login',
      ]);
      const attempt = (challenge) =>
        browser().post('passkeys/login', {
          credential: user.device.get({ ...options, challenge }),
        });
      expect((await attempt(options.challenge)).code).toBe('CHALLENGE_EXPIRED');
      expect((await attempt('aW52ZW50ZWQ')).code).toBe('CHALLENGE_EXPIRED');
      const confirm = await user.client.post('passkeys/confirm/options');
      expect((await attempt(confirm.options.challenge)).code).toBe('CHALLENGE_EXPIRED');
      const register = await user.client.post('passkeys/options');
      expect((await attempt(register.options.challenge)).code).toBe('CHALLENGE_EXPIRED');
    });

    it('notices a copied device', async () => {
      const user = await withPasskey({ counts: true });
      expect((await loginWith(user.device)).status).toBe(200);
      expect((await loginWith(user.device)).status).toBe(200);
      const copy = await loginWith(user.device, { signCount: 2 });
      expect([copy.status, copy.code]).toEqual([401, 'INVALID_PASSKEY']);
      const [event] = await readAudit({ event: 'passkey.failed', limit: 1 });
      expect(event.detail.reason).toBe('copied passkey');
    });

    it('does not let junk from a shared address keep people out', async () => {
      const user = await withPasskey();
      const shared = browser();
      for (let i = 0; i < 12; i++) {
        await Promise.all(
          Array.from({ length: 10 }, () => shared.post('passkeys/login', { credential: {} }))
        );
      }
      expect((await loginWith(user.device, {}, shared)).status).toBe(200);
    });

    it('answers nonsense with an error, never a crash', async () => {
      const user = await withPasskey();
      const { options } = await user.client.post('passkeys/options');
      const good = new SoftwarePasskey().create(options);
      const login = user.device.get({ rpId: 'shop.example', challenge: 'x' });
      const nonsense = [
        undefined,
        null,
        'text',
        [],
        {},
        { type: 'public-key' },
        { ...good, id: 'a+b/' },
        { ...good, id: 'x'.repeat(200_000) },
        { ...good, response: null },
        { ...good, response: { ...good.response, clientDataJSON: 'bnVsbA' } },
        { ...good, response: { ...good.response, clientDataJSON: '_____w' } },
        { ...good, response: { ...good.response, attestationObject: 'gaFh' } },
        { ...login, response: { ...login.response, signature: 5 } },
        { ...login, response: { ...login.response, authenticatorData: 'AAAA' } },
        { ...login, id: "x' OR 1=1 --" },
      ];
      for (const credential of nonsense) {
        expect((await user.client.post('passkeys', { credential })).status).toBe(401);
        expect((await browser().post('passkeys/login', { credential })).status).toBe(401);
      }
    });

    // ── Adding one to someone else's account ───────────────────

    it('refuses a bad or weak new passkey', async () => {
      const user = await signUp();
      await prove(user.client);
      const rsa = new SoftwarePasskey({ algorithm: -257 });
      const jwk = rsa.keys.publicKey.export({ format: 'jwk' });
      const point = Buffer.alloc(32, 1);
      const lies = [
        { client: { origin: 'https://evil.example' } },
        { client: { type: 'webauthn.get' } },
        { rpId: 'evil.example' },
        { flags: 0x59 },
        { flags: 0x1d }, // no key in it
        { id: 'c29tZW9uZSBlbHNl' },
        { attestation: Buffer.from('a0', 'hex') },
        // A key that is not on the curve
        {
          publicKey: cbor(
            new Map([
              [1, 2],
              [3, -7],
              [-1, 1],
              [-2, point],
              [-3, point],
            ])
          ),
        },
        // RSA with too short a key, and with an exponent of 3
        {
          publicKey: cbor(
            new Map([
              [1, 3],
              [3, -257],
              [-1, point],
              [-2, Buffer.from([1, 0, 1])],
            ])
          ),
        },
        {
          publicKey: cbor(
            new Map([
              [1, 3],
              [3, -257],
              [-1, Buffer.from(jwk.n, 'base64url')],
              [-2, Buffer.from([0, 0, 3])],
            ])
          ),
        },
        // An algorithm we did not ask for
        {
          publicKey: cbor(
            new Map([
              [1, 2],
              [3, -47],
              [-1, 8],
              [-2, point],
              [-3, point],
            ])
          ),
        },
        { publicKey: Buffer.concat([rsa.publicKey(), Buffer.from([0])]) }, // extra bytes
      ];
      for (const lie of lies) {
        const { options } = await user.client.post('passkeys/options');
        const result = await user.client.post('passkeys', {
          credential: new SoftwarePasskey().create(options, lie),
        });
        expect([result.status, result.code]).toEqual([401, 'INVALID_PASSKEY']);
      }
      expect((await user.client.get('passkeys')).passkeys).toEqual([]);
    });

    it('needs more than a stolen session', async () => {
      const user = await withPasskey();
      const fresh = browser();
      expect((await fresh.post('login', user)).status).toBe(200);
      expect((await fresh.post('passkeys/options')).code).toBe('PASSWORD_REQUIRED');
      await ageSessions(user);
      expect((await user.client.post('passkeys/options')).code).toBe('PASSWORD_REQUIRED');
      expect((await user.client.remove(`passkeys/${user.device.passkey.id}`)).code).toBe(
        'PASSWORD_REQUIRED'
      );
      expect((await user.client.post('passkeys/only', { enabled: true })).code).toBe(
        'PASSWORD_REQUIRED'
      );
      expect((await browser().post('passkeys/options')).status).toBe(401);
    });

    it("cannot touch another person's passkeys", async () => {
      const victim = await withPasskey();
      const attacker = await withPasskey();
      const id = victim.device.passkey.id;
      expect((await attacker.client.remove(`passkeys/${id}`)).status).toBe(404);

      // Register the victim's passkey id as the attacker's own
      const start = await attacker.client.post('passkeys/options');
      const fake = new SoftwarePasskey();
      fake.id = victim.device.id;
      const stolen = await attacker.client.post('passkeys', {
        credential: fake.create(start.options),
      });
      expect([stolen.status, stolen.code]).toEqual([409, 'PASSKEY_EXISTS']);

      // Finish a registration the victim started, and confirm as the victim
      const theirs = await victim.client.post('passkeys/options');
      const credential = new SoftwarePasskey().create(theirs.options);
      expect((await attacker.client.post('passkeys', { credential })).code).toBe(
        'CHALLENGE_EXPIRED'
      );
      const confirm = await victim.client.post('passkeys/confirm/options');
      const answer = attacker.device.get(confirm.options);
      expect((await victim.client.post('confirm', { credential: answer })).code).toBe(
        'UNKNOWN_PASSKEY'
      );
      expect((await loginWith(victim.device)).user.id).toBe(victim.id);
    });

    it('does not let a stranger add one to an address they do not own', async () => {
      const squatter = await signUp({ verified: false });
      await prove(squatter.client);
      expect((await squatter.client.post('passkeys/options')).code).toBe('EMAIL_NOT_VERIFIED');
    });

    it("removes an intruder's passkey when the owner resets the password", async () => {
      const user = await withPasskey();
      const intruder = user.device;
      const pending = await user.client.post('passkeys/options');
      await browser().post('password/forgot', { email: user.email });
      const token = await tokenFrom('reset-password', user.email);
      const reset = await browser().post('password/reset', {
        token,
        password: 'a brand new phrase',
      });
      expect(reset.status).toBe(200);
      expect((await loginWith(intruder)).code).toBe('UNKNOWN_PASSKEY');
      const late = new SoftwarePasskey().create(pending.options);
      expect((await user.client.post('passkeys', { credential: late })).status).toBe(401);
    });

    it('does nothing for a session that ended while it was working', async () => {
      const user = await withPasskey();
      const cookie = [...user.client.cookies].map((pair) => pair.join('=')).join('; ');
      const session = await getSession(new Request(base, { headers: { Cookie: cookie } }));
      const { options } = await user.client.post('passkeys/options');
      const confirm = await user.client.post('passkeys/confirm/options');
      session.passkeyAt = Date.now();
      await endAllSessions(user.id);
      const device = new SoftwarePasskey();
      for (const action of [
        () => addPasskeyTo(session, device.create(options)),
        () => confirmWithPasskey(session, user.device.get(confirm.options)),
        () => removePasskey(session, user.device.passkey.id),
        () => setPasskeyOnly(session, true),
      ]) {
        await expect(action()).rejects.toThrow('Log in again');
      }
      expect((await listPasskeys(user.id)).map((p) => p.id)).toEqual([user.device.passkey.id]);
      expect((await loginWith(user.device)).user.passkey_only).toBe(false);
    });

    it('stops when the account is disabled', async () => {
      const user = await withPasskey();
      await disableUser(user.id);
      const { status, code } = await loginWith(user.device);
      expect([status, code]).toEqual([403, 'ACCOUNT_DISABLED']);
    });

    // ── Passkey-only accounts ──────────────────────────────────

    it('gives a phished password nothing once only passkeys may log in', async () => {
      const user = await withPasskey();
      const elsewhere = await loginWith(user.device);
      await turnOnPasskeyOnly(user);
      expect((await elsewhere.client.get('me')).status).toBe(401);
      expect((await user.client.get('me')).user.passkey_only).toBe(true);

      const thief = browser();
      const login = await thief.post('login', { email: user.email, password: PASSWORD });
      expect([login.mfaRequired, login.passkeyOnly, login.user]).toEqual([true, true, undefined]);
      expect((await thief.get('me')).status).toBe(401);
      for (const code of ['000000', '', 'AAAA-AAAA-AAAA-AAAA']) {
        const { status } = await thief.post('login/verify', { challenge: login.challenge, code });
        expect(status).toBe(401);
      }
      expect((await loginWith(user.device)).status).toBe(200);
    });

    it('gives a stolen session and password no way to turn it off', async () => {
      const user = await withPasskey();
      await turnOnPasskeyOnly(user);
      await ageSessions(user);
      const { client } = user;
      expect((await client.post('confirm', { password: PASSWORD })).code).toBe('PASSKEY_REQUIRED');
      expect((await client.post('mfa/setup', { password: PASSWORD })).code).toBe('PASSKEY_ONLY');
      const changed = await client.post('password', {
        current_password: PASSWORD,
        new_password: 'chosen by the thief',
      });
      expect(changed.status).toBe(200);
      for (const attempt of [
        () => client.post('passkeys/only', { enabled: false }),
        () => client.post('passkeys/only', { enabled: true }),
        () => client.post('passkeys/options'),
        () => client.remove(`passkeys/${user.device.passkey.id}`),
      ]) {
        const { status, code } = await attempt();
        expect([status, code]).toEqual([403, 'PASSKEY_REQUIRED']);
      }
      expect((await loginWith(user.device)).status).toBe(200);
    });

    it('gives a stolen email account no way in either', async () => {
      const user = await withPasskey();
      await turnOnPasskeyOnly(user);
      await browser().post('password/forgot', { email: user.email });
      const token = await tokenFrom('reset-password', user.email);
      const password = 'chosen by the thief';
      expect((await browser().post('password/reset', { token, password })).status).toBe(200);
      const login = await browser().post('login', { email: user.email, password });
      expect([login.mfaRequired, login.user]).toEqual([true, undefined]);
      expect((await loginWith(user.device)).status).toBe(200);
    });

    it('lets the owner back in with a recovery code, once', async () => {
      const user = await withPasskey();
      const [code, second] = await turnOnPasskeyOnly(user);
      const client = browser();
      const { challenge } = await client.post('login', { email: user.email, password: PASSWORD });
      expect((await client.post('login/verify', { challenge, code })).status).toBe(200);
      expect((await client.post('passkeys/options')).code).toBe('PASSKEY_REQUIRED');
      await prove(client, second);
      const replacement = await addPasskey(client, {}, 'New phone');
      expect((await client.remove(`passkeys/${user.device.passkey.id}`)).status).toBe(200);
      expect((await loginWith(replacement)).status).toBe(200);
      const again = await browser().post('login', { email: user.email, password: PASSWORD });
      expect(
        (await browser().post('login/verify', { challenge: again.challenge, code })).status
      ).toBe(401);
    });

    it('never locks the owner out by removing the last one', async () => {
      const user = await withPasskey();
      await turnOnPasskeyOnly(user);
      await confirmWith(user.device, user.client);
      const second = await addPasskey(user.client);
      const results = await Promise.all(
        [user.device, second].map((d) => user.client.remove(`passkeys/${d.passkey.id}`))
      );
      expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
      expect((await user.client.get('passkeys')).passkeys.length).toBe(1);
      expect((await user.client.post('passkeys/only', { enabled: false })).status).toBe(200);
      const login = await browser().post('login', { email: user.email, password: PASSWORD });
      expect(login.user.id).toBe(user.id);
    });

    it('proves the passkey works before the password stops working', async () => {
      const without = await signUp();
      expect((await without.client.post('passkeys/only', { enabled: true })).code).toBe(
        'PASSWORD_REQUIRED'
      );
      await prove(without.client);
      expect((await without.client.post('passkeys/only', { enabled: true })).code).toBe(
        'PASSKEY_REQUIRED'
      );
      expect((await without.client.post('passkeys/confirm/options')).code).toBe('NO_PASSKEY');
      const untested = await withPasskey();
      expect((await untested.client.post('passkeys/only', { enabled: true })).code).toBe(
        'PASSKEY_REQUIRED'
      );
      expect((await untested.client.post('passkeys/only', { enabled: 'yes' })).status).toBe(400);
    });

    it('asks for the code too when two-factor is on', async () => {
      const user = await signUp();
      const setup = await user.client.post('mfa/setup', { password: PASSWORD });
      const secret = fromBase32(setup.secret);
      const step = Math.floor(Date.now() / 30_000);
      const { recovery_codes } = await user.client.post('mfa/enable', {
        code: totpCode(secret, step - 1),
      });
      // A stolen session and password, without the phone
      await prove(user.client);
      const refused = await user.client.post('passkeys/options');
      expect([refused.code, refused.codeRequired]).toEqual(['PASSWORD_REQUIRED', true]);
      expect((await user.client.post('passkeys/only', { enabled: true })).code).toBe(
        'PASSWORD_REQUIRED'
      );
      const wrong = await user.client.post('confirm', { password: PASSWORD, code: '000000' });
      expect(wrong.code).toBe('INVALID_CODE');
      await prove(user.client, recovery_codes[0]);
      const device = await addPasskey(user.client);
      expect((await loginWith(device)).status).toBe(200);
    });

    it('stops a thief who was already inside when the owner locks the account', async () => {
      const attacks = {
        // Plant an authenticator, change the password, or keep a session alive
        'mfa/setup': (thief) => thief.post('mfa/setup', { password: PASSWORD }),
        password: (thief) =>
          thief.post('password', {
            current_password: PASSWORD,
            new_password: 'chosen by the thief',
          }),
        confirm: (thief) => thief.post('confirm', { password: PASSWORD }),
      };
      for (const attack of Object.values(attacks)) {
        const user = await withPasskey();
        const thief = browser();
        expect((await thief.post('login', user)).status).toBe(200);
        await confirmWith(user.device, user.client);
        let locked = false;
        const secrets = [];
        const attacking = (async () => {
          while (!locked) {
            const { secret } = await attack(thief);
            secrets.push(...(secret ? [secret] : []));
          }
        })();
        await Bun.sleep(60);
        const on = await user.client.post('passkeys/only', { enabled: true });
        locked = true;
        await attacking;
        expect((await thief.get('me')).status).toBe(401);
        if (on.status !== 200) {
          // The password change came first and logged the owner out, as it should
          continue;
        }
        for (const password of [PASSWORD, 'chosen by the thief']) {
          const login = await browser().post('login', { email: user.email, password });
          expect(login.user).toBeUndefined();
          if (login.challenge && secrets.length > 0) {
            const code = totpCode(fromBase32(secrets.at(-1)), Math.floor(Date.now() / 30_000));
            const { challenge } = login;
            expect((await browser().post('login/verify', { challenge, code })).status).toBe(401);
          }
        }
        expect((await loginWith(user.device)).status).toBe(200);
      }
    });

    it('makes a copy of the session worthless when passkey-only is turned on', async () => {
      const user = await withPasskey();
      const thief = browser();
      for (const [key, value] of user.client.cookies) {
        thief.cookies.set(key, value);
      }
      const { options } = await thief.post('passkeys/options');
      await turnOnPasskeyOnly(user);
      const credential = new SoftwarePasskey().create(options);
      expect((await thief.post('passkeys', { credential })).status).toBe(401);
      expect((await thief.get('me')).status).toBe(401);
      expect((await user.client.get('me')).status).toBe(200);
      // Nor does the challenge work in the owner's new session
      expect((await user.client.post('passkeys', { credential })).code).toBe('CHALLENGE_EXPIRED');
    });

    it('logs a lost phone out when its passkey is removed', async () => {
      for (const remove of [
        (user) => user.client.remove(`passkeys/${user.device.passkey.id}`),
        (user) => clearMfa(user.id),
      ]) {
        const user = await withPasskey();
        const phone = (await loginWith(user.device)).client;
        expect((await phone.get('me')).status).toBe(200);
        await remove(user);
        expect((await phone.get('me')).status).toBe(401);
      }
    });

    if (url) {
      it('works when the project numbers its users with BIGINT', async () => {
        await database().script('ALTER TABLE users ALTER COLUMN id TYPE BIGINT');
        await closeConnections();
        try {
          const user = await withPasskey();
          expect(typeof user.id).toBe('string');
          expect((await loginWith(user.device)).user.id).toBe(user.id);
          await turnOnPasskeyOnly(user);
        } finally {
          await database().script('ALTER TABLE users ALTER COLUMN id TYPE INTEGER');
          await closeConnections();
        }
      });
    }

    it('replaces authenticator codes, and an admin can undo it all', async () => {
      const user = await withPasskey();
      const setup = await user.client.post('mfa/setup', { password: PASSWORD });
      const secret = fromBase32(setup.secret);
      const step = Math.floor(Date.now() / 30_000);
      const enabled = await user.client.post('mfa/enable', { code: totpCode(secret, step - 1) });
      expect(enabled.status).toBe(200);
      expect((await loginWith(user.device)).status).toBe(200); // no code needed as well
      await turnOnPasskeyOnly(user);
      const { challenge } = await browser().post('login', {
        email: user.email,
        password: PASSWORD,
      });
      for (const code of [totpCode(secret, step), enabled.recovery_codes[0]]) {
        expect((await browser().post('login/verify', { challenge, code })).status).toBe(401);
      }
      await clearMfa(user.id);
      const login = await browser().post('login', { email: user.email, password: PASSWORD });
      expect(login.user.passkey_only).toBe(false);
      expect((await loginWith(user.device)).code).toBe('UNKNOWN_PASSKEY');
    });

    it('ends a password login that was under way when the password stopped working', async () => {
      const user = await withPasskey();
      expect((await confirmWith(user.device, user.client)).status).toBe(200);
      const clients = [];
      const logins = [];
      for (let i = 0; i < 10; i++) {
        const client = browser();
        clients.push(client);
        logins.push(client.post('login', { email: user.email, password: PASSWORD }));
      }
      await Bun.sleep(100);
      expect((await user.client.post('passkeys/only', { enabled: true })).status).toBe(200);
      await Promise.all(logins);
      for (const client of clients) {
        expect((await client.get('me')).status).toBe(401);
      }
    });
  });
}
