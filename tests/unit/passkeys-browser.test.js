/** The browser half of passkeys, against a pretend browser and server. */
import { afterEach, beforeEach, expect, it } from 'bun:test';

import * as passkeys from '../../core/passkeys.js';

const saved = {};
const names = ['fetch', 'PublicKeyCredential', 'isSecureContext', 'navigator', 'location'];
let prompts;
let answers;
let signals;

const bytes = (text) => new TextEncoder().encode(text).buffer;
const picked = {
  id: 'a2V5',
  rawId: bytes('key'),
  type: 'public-key',
  response: {
    clientDataJSON: bytes('client'),
    authenticatorData: bytes('data'),
    signature: bytes('signature'),
    userHandle: bytes('who'),
  },
};

const set = (name, value) =>
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

beforeEach(() => {
  for (const name of names) {
    saved[name] = Object.getOwnPropertyDescriptor(globalThis, name);
  }
  prompts = [];
  signals = [];
  answers = {
    'passkeys/login/options': () => [
      200,
      { options: { rpId: 'shop.example', challenge: 'YWJj', allowCredentials: [] } },
    ],
    'passkeys/login': () => [200, { user: { id: 1 } }],
  };
  set('isSecureContext', true);
  set('location', { hostname: 'shop.example' });
  set(
    'PublicKeyCredential',
    Object.assign(function PublicKeyCredential() {}, {
      isConditionalMediationAvailable: async () => true,
      signalUnknownCredential: async (what) => signals.push(what),
    })
  );
  set('fetch', async (path, { body }) => {
    const [status, data] = answers[path.replace('/api/auth/', '')](JSON.parse(body ?? 'null'));
    return new Response(JSON.stringify(data), { status });
  });
  const ask = (options) =>
    new Promise((resolve, reject) => {
      options.signal.addEventListener('abort', () => reject(options.signal.reason));
      prompts.push({
        options,
        pick: () => resolve(picked),
        cancel: () => reject(new DOMException('no', 'NotAllowedError')),
      });
    });
  set('navigator', { credentials: { get: ask, create: ask } });
});

afterEach(() => {
  for (const name of names) {
    if (saved[name]) {
      Object.defineProperty(globalThis, name, saved[name]);
    } else {
      delete globalThis[name];
    }
  }
});

const prompt = async (number) => {
  for (let i = 0; i < 200 && prompts.length < number; i++) {
    await Bun.sleep(5);
  }
  expect(prompts.length).toBe(number);
  return prompts[number - 1];
};
const codeOf = (promise) =>
  promise.then(
    () => 'worked',
    (error) => error.code
  );

it('logs in, and reports a cancelled prompt as CANCELLED', async () => {
  const first = passkeys.login();
  (await prompt(1)).pick();
  expect(await first).toEqual({ id: 1 });
  const second = codeOf(passkeys.login());
  (await prompt(2)).cancel();
  expect(await second).toBe('CANCELLED');
});

it('gives every failure a code', async () => {
  answers['passkeys/login/options'] = () => {
    throw new TypeError('Failed to fetch');
  };
  expect(await codeOf(passkeys.login())).toBe('NETWORK');
  expect(await codeOf(passkeys.autofill())).toBe('NETWORK');
  answers['passkeys/options'] = () => [
    403,
    { error: 'Confirm', code: 'PASSWORD_REQUIRED', codeRequired: true },
  ];
  const error = await passkeys.add().catch((e) => e);
  expect([error.code, error.codeRequired, error.status]).toEqual(['PASSWORD_REQUIRED', true, 403]);
  set('isSecureContext', false);
  expect(await codeOf(passkeys.login())).toBe('NOT_SUPPORTED');
  expect(await codeOf(passkeys.autofill())).toBe('NOT_SUPPORTED');
});

it('keeps offering autofill after the button is tried and cancelled', async () => {
  const autofill = passkeys.autofill();
  expect((await prompt(1)).options.mediation).toBe('conditional');
  const button = codeOf(passkeys.login());
  (await prompt(2)).cancel();
  expect(await button).toBe('CANCELLED');
  const again = await prompt(3);
  expect(again.options.mediation).toBe('conditional');
  again.pick();
  expect(await autofill).toEqual({ id: 1 });
});

it('stops autofill once the button has logged in', async () => {
  const autofill = codeOf(passkeys.autofill());
  await prompt(1);
  const button = passkeys.login();
  (await prompt(2)).pick();
  await button;
  expect(await autofill).toBe('CANCELLED');
  await Bun.sleep(30);
  expect(prompts.length).toBe(2);
});

it('never interrupts a button that was pressed while autofill was starting', async () => {
  const autofill = codeOf(passkeys.autofill());
  const button = passkeys.login();
  const shown = await prompt(1);
  expect(shown.options.mediation).toBeUndefined();
  await Bun.sleep(30);
  expect(shown.options.signal.aborted).toBe(false);
  shown.pick();
  expect(await button).toEqual({ id: 1 });
  expect(await autofill).toBe('CANCELLED');
});

it('asks again when autofill was left open too long, and stops when told to', async () => {
  let late = true;
  answers['passkeys/login'] = () =>
    late ? [400, { code: 'CHALLENGE_EXPIRED' }] : [200, { user: { id: 1 } }];
  const autofill = passkeys.autofill();
  (await prompt(1)).pick();
  const second = await prompt(2);
  late = false;
  second.pick();
  expect(await autofill).toEqual({ id: 1 });

  const controller = new AbortController();
  const stopped = codeOf(passkeys.autofill({ signal: controller.signal }));
  await prompt(3);
  controller.abort();
  expect(await stopped).toBe('CANCELLED');
});

it('tells the device about a removed passkey only when it must be ours', async () => {
  answers['passkeys/login'] = () => [401, { code: 'UNKNOWN_PASSKEY' }];
  const attempt = async (number) => {
    const login = codeOf(passkeys.login());
    (await prompt(number)).pick();
    expect(await login).toBe('UNKNOWN_PASSKEY');
  };
  await attempt(1);
  expect(signals).toEqual([{ rpId: 'shop.example', credentialId: 'a2V5' }]);
  set('location', { hostname: 'other.shop.example' });
  await attempt(2);
  expect(signals.length).toBe(1);
});
