/**
 * Passkeys in the browser, for the endpoints in `core/server/auth-endpoints.js`.
 *
 *   import { passkeys } from 'africode'; // or '@africode/core/browser'
 *
 *   if (passkeys.supported()) {
 *     button.onclick = () => passkeys.login().then(() => (location.href = '/'));
 *   }
 *
 * Every function throws a PasskeyError with a `code`. `CANCELLED` means the
 * person closed the prompt, which needs no error message.
 *
 * @module core/passkeys
 */
const BASE = '/api/auth/';
// Shorter than the server allows, for a login page left open
const AUTOFILL_REFRESH_MS = 4 * 60_000;
const RETRY_MS = 10_000;
const TAKEN_OVER = 'taken over';

export class PasskeyError extends Error {
  constructor(message, code, { status = null, codeRequired = false, takenOver = false } = {}) {
    super(message);
    this.name = 'PasskeyError';
    this.code = code;
    this.status = status;
    // With PASSWORD_REQUIRED: a two-factor code is needed too
    this.codeRequired = codeRequired;
    // Another prompt replaced this one
    this.takenOver = takenOver;
  }
}

/** Whether this browser has passkeys. They need https, or http://localhost. */
export function supported() {
  return globalThis.isSecureContext === true && typeof PublicKeyCredential === 'function';
}

/** Whether the browser can offer passkeys in the email field of a login form. */
export async function autofillSupported() {
  return (
    supported() &&
    (await PublicKeyCredential.isConditionalMediationAvailable?.().catch(() => false)) === true
  );
}

async function send(path, body = {}, method = 'POST') {
  let response;
  try {
    response = await fetch(BASE + path, {
      method,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new PasskeyError('Could not reach the server', 'NETWORK');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new PasskeyError(data.error ?? 'Something went wrong', data.code ?? 'ERROR', {
      status: response.status,
      codeRequired: data.codeRequired,
    });
  }
  return data;
}

function toBytes(text) {
  const binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function toText(buffer) {
  let binary = '';
  for (const byte of new Uint8Array(buffer)) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

const withBytes = (credentials) => credentials.map((item) => ({ ...item, id: toBytes(item.id) }));

// A browser shows one passkey prompt at a time, so a new one ends the last,
// such as autofill when the person presses the button instead
let current = null;
// A button press in progress: becomes true if it works, so that autofill can stop
let pressed = null;

async function prompt(action, options, outside) {
  current?.abort(TAKEN_OVER);
  const controller = new AbortController();
  current = controller;
  const stop = () => controller.abort();
  outside?.addEventListener('abort', stop);
  if (outside?.aborted) {
    stop();
  }
  try {
    return await navigator.credentials[action]({ ...options, signal: controller.signal });
  } catch (error) {
    if (controller.signal.reason === TAKEN_OVER) {
      throw new PasskeyError('Cancelled', 'CANCELLED', { takenOver: true });
    }
    const codes = {
      NotAllowedError: ['Cancelled', 'CANCELLED'],
      AbortError: ['Cancelled', 'CANCELLED'],
      InvalidStateError: ['This device already has a passkey for this account', 'PASSKEY_EXISTS'],
      SecurityError: ['Passkeys do not work at this address', 'WRONG_SITE'],
    };
    throw new PasskeyError(...(codes[error.name] ?? [error.message, 'ERROR']));
  } finally {
    outside?.removeEventListener('abort', stop);
    if (current === controller) {
      current = null;
    }
  }
}

/** Run something a person asked for with a button. */
async function pressing(action) {
  if (!supported()) {
    throw new PasskeyError('This browser does not support passkeys', 'NOT_SUPPORTED');
  }
  const result = action();
  const outcome = result.then(
    () => true,
    () => false
  );
  pressed = outcome;
  try {
    return await result;
  } finally {
    if (pressed === outcome) {
      pressed = null;
    }
  }
}

/**
 * Make a passkey for the person who is logged in. If the code is
 * PASSWORD_REQUIRED, ask for their password, call confirm({ password }), then
 * try again. When the error has `codeRequired`, ask for a two-factor code too.
 */
export function add({ name } = {}) {
  return pressing(() => make(name));
}

async function make(name) {
  const { options } = await send('passkeys/options');
  const made = await prompt('create', {
    publicKey: {
      ...options,
      challenge: toBytes(options.challenge),
      user: { ...options.user, id: toBytes(options.user.id) },
      excludeCredentials: withBytes(options.excludeCredentials),
    },
  });
  const { passkey } = await send('passkeys', {
    name,
    credential: {
      id: made.id,
      rawId: toText(made.rawId),
      type: made.type,
      response: {
        clientDataJSON: toText(made.response.clientDataJSON),
        attestationObject: toText(made.response.attestationObject),
        transports: made.response.getTransports?.() ?? [],
      },
    },
  });
  return passkey;
}

async function answer(options, extra, signal) {
  const used = await prompt(
    'get',
    {
      ...extra,
      publicKey: {
        ...options,
        challenge: toBytes(options.challenge),
        allowCredentials: withBytes(options.allowCredentials),
      },
    },
    signal
  );
  const { clientDataJSON, authenticatorData, signature, userHandle } = used.response;
  return {
    id: used.id,
    rawId: toText(used.rawId),
    type: used.type,
    response: {
      clientDataJSON: toText(clientDataJSON),
      authenticatorData: toText(authenticatorData),
      signature: toText(signature),
      userHandle: userHandle?.byteLength ? toText(userHandle) : null,
    },
  };
}

async function finishLogin(credential, rpId) {
  try {
    return (await send('passkeys/login', { credential })).user;
  } catch (error) {
    // Ask the device to stop offering a passkey that was removed here. Not when
    // other apps may share the name: it could be theirs.
    const ours = rpId === location.hostname && rpId !== 'localhost';
    if (error.code === 'UNKNOWN_PASSKEY' && ours) {
      await PublicKeyCredential.signalUnknownCredential?.({
        rpId,
        credentialId: credential.id,
      }).catch(() => {});
    }
    throw error;
  }
}

/** Log in with a passkey, when the person presses a button. Returns the user. */
export function login({ signal } = {}) {
  return pressing(async () => {
    const { options } = await send('passkeys/login/options');
    return finishLogin(await answer(options, {}, signal), options.rpId);
  });
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/**
 * Offer passkeys in the email field while the person looks at the login form.
 * The field needs autocomplete="username webauthn". Call it once when the page
 * opens; it waits until someone picks a passkey, and returns the user.
 */
export async function autofill({ signal } = {}) {
  if (!(await autofillSupported())) {
    throw new PasskeyError('This browser does not support passkey autofill', 'NOT_SUPPORTED');
  }
  for (let round = 0; ; round++) {
    const refresh = new AbortController();
    const stop = () => refresh.abort();
    signal?.addEventListener('abort', stop);
    if (signal?.aborted) {
      stop();
    }
    let timer;
    try {
      // Never interrupt a button. Once it has worked there is nothing to offer.
      if (await pressed) {
        throw new PasskeyError('Cancelled', 'CANCELLED');
      }
      const { options } = await send('passkeys/login/options');
      if (pressed) {
        continue;
      }
      timer = setTimeout(stop, AUTOFILL_REFRESH_MS);
      const credential = await answer(options, { mediation: 'conditional' }, refresh.signal);
      return await finishLogin(credential, options.rpId);
    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }
      if (error.code === 'NETWORK' && round > 0) {
        await wait(RETRY_MS); // such as a laptop waking up
      } else if (
        error.code !== 'CHALLENGE_EXPIRED' &&
        !error.takenOver &&
        !refresh.signal.aborted
      ) {
        throw error;
      }
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
    }
  }
}

/**
 * Prove who is there before something sensitive: with a passkey, or with
 * `password`, and `code` for an account that has two-factor on.
 */
export async function confirm({ password, code } = {}) {
  if (password !== undefined) {
    await send('confirm', { password, code });
    return;
  }
  await pressing(async () => {
    const { options } = await send('passkeys/confirm/options');
    await send('confirm', { credential: await answer(options, {}) });
  });
}

/** The logged-in person's passkeys. */
export async function list() {
  return (await send('passkeys', undefined, 'GET')).passkeys;
}

export async function remove(id) {
  await send(`passkeys/${encodeURIComponent(id)}`, undefined, 'DELETE');
}

/**
 * Stop the password from logging in, or allow it again. Turning it on returns
 * recovery codes, which cannot be shown again, and every passkey that can log
 * in, so that the person can check they are all theirs.
 *
 * @returns {Promise<{ recoveryCodes: string[], passkeys: object[] } | null>}
 */
export async function setOnly(enabled) {
  const result = await send('passkeys/only', { enabled });
  return enabled ? { recoveryCodes: result.recovery_codes, passkeys: result.passkeys } : null;
}
