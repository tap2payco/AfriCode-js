/**
 * Checks passkey messages from browsers (WebAuthn level 3). Nothing here reads
 * the database or trusts the request: it answers "is this message genuine?".
 *
 * The maker of the passkey device is not checked (attestation "none"), as for
 * any public website.
 *
 * @module core/server/auth/webauthn
 */
import { createHash, createPublicKey, timingSafeEqual, verify } from 'node:crypto';

const MAX_INPUT = 100_000;
const MAX_ID_BYTES = 1023;

const ES256 = -7;
const EDDSA = -8;
const RS256 = -257;
/** Signature kinds accepted, best first. Together they cover every current device. */
export const ALGORITHMS = [ES256, EDDSA, RS256];

/** Why a passkey was refused: for the audit log, not for the visitor. */
export class PasskeyRefused extends Error {}

function check(condition, reason) {
  if (!condition) {
    throw new PasskeyRefused(reason);
  }
}

const sha256 = (data) => createHash('sha256').update(data).digest();

function fromBase64url(text, name) {
  check(typeof text === 'string' && text.length > 0 && text.length <= MAX_INPUT, `bad ${name}`);
  check(/^[A-Za-z0-9_-]+$/.test(text), `bad ${name}`);
  return Buffer.from(text, 'base64url');
}

/**
 * Read one CBOR value: the parts of the format passkeys use, and no others.
 * @returns {[unknown, number]} the value, and where the next one starts
 */
export function readCbor(bytes, start = 0, depth = 0) {
  check(depth < 8 && start < bytes.length, 'bad CBOR');
  const kind = bytes[start] >> 5;
  const info = bytes[start] & 31;
  let at = start + 1;
  let size = info;
  if (info >= 24) {
    check(info <= 26, 'bad CBOR'); // no 64-bit, reserved or open-ended lengths
    const width = 1 << (info - 24);
    check(at + width <= bytes.length, 'bad CBOR');
    size = bytes.readUIntBE(at, width);
    at += width;
  }
  switch (kind) {
    case 0:
      return [size, at];
    case 1:
      return [-1 - size, at];
    case 2:
    case 3: {
      check(at + size <= bytes.length, 'bad CBOR');
      const data = bytes.subarray(at, at + size);
      return [kind === 2 ? data : data.toString('utf8'), at + size];
    }
    case 4: {
      const list = [];
      for (let i = 0; i < size; i++) {
        const [item, next] = readCbor(bytes, at, depth + 1);
        list.push(item);
        at = next;
      }
      return [list, at];
    }
    case 5: {
      const map = new Map();
      for (let i = 0; i < size; i++) {
        const [key, afterKey] = readCbor(bytes, at, depth + 1);
        const [value, next] = readCbor(bytes, afterKey, depth + 1);
        check(['string', 'number'].includes(typeof key) && !map.has(key), 'bad CBOR');
        map.set(key, value);
        at = next;
      }
      return [map, at];
    }
    default: {
      const simple = { 20: false, 21: true, 22: null }[info];
      check(kind === 7 && simple !== undefined, 'bad CBOR');
      return [simple, at];
    }
  }
}

/** Turn the device's public key into one that can be stored and used. */
function readPublicKey(cose) {
  check(cose instanceof Map, 'bad public key');
  const algorithm = cose.get(3);
  const bytes = (label, min, max = min) => {
    const value = cose.get(label);
    check(Buffer.isBuffer(value) && value.length >= min && value.length <= max, 'bad public key');
    return value.toString('base64url');
  };
  let jwk;
  if (algorithm === ES256) {
    check(cose.get(1) === 2 && cose.get(-1) === 1, 'bad public key');
    jwk = { kty: 'EC', crv: 'P-256', x: bytes(-2, 32), y: bytes(-3, 32) };
  } else if (algorithm === EDDSA) {
    check(cose.get(1) === 1 && cose.get(-1) === 6, 'bad public key');
    jwk = { kty: 'OKP', crv: 'Ed25519', x: bytes(-2, 32) };
  } else {
    check(algorithm === RS256 && cose.get(1) === 3, 'unsupported algorithm');
    jwk = { kty: 'RSA', n: bytes(-1, 256, 1024), e: bytes(-2, 3) };
    check(jwk.e === 'AQAB', 'bad public key');
  }
  try {
    const key = createPublicKey({ key: jwk, format: 'jwk' });
    return { algorithm, publicKey: key.export({ type: 'spki', format: 'der' }).toString('base64') };
  } catch {
    throw new PasskeyRefused('bad public key');
  }
}

/**
 * The browser's own statement of which site asked. This is what defeats
 * phishing: a fake site cannot make the browser write another origin.
 */
function readClientData(encoded, type, isOurOrigin) {
  const bytes = fromBase64url(encoded, 'client data');
  let data = null;
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    // refused below
  }
  check(data !== null && typeof data === 'object', 'bad client data');
  check(data.type === type, 'wrong type');
  check(typeof data.origin === 'string' && isOurOrigin(data.origin), 'wrong origin');
  check(data.crossOrigin !== true && data.topOrigin === undefined, 'inside another site');
  check(typeof data.challenge === 'string' && data.challenge.length > 0, 'bad challenge');
  return { challenge: data.challenge, hash: sha256(bytes) };
}

function readAuthenticatorData(bytes, rpId) {
  check(bytes.length >= 37, 'bad authenticator data');
  check(timingSafeEqual(bytes.subarray(0, 32), sha256(rpId)), 'wrong site');
  const flags = bytes[32];
  check(flags & 0x01, 'nobody was present');
  // A fingerprint, face or PIN: makes a passkey two factors in one
  check(flags & 0x04, 'the person was not verified');
  const syncable = Boolean(flags & 0x08);
  const synced = Boolean(flags & 0x10);
  check(syncable || !synced, 'bad authenticator data');
  const result = { signCount: bytes.readUInt32BE(33), syncable, synced };

  let at = 37;
  if (flags & 0x40) {
    check(bytes.length >= at + 18, 'bad authenticator data');
    const idLength = bytes.readUInt16BE(at + 16);
    at += 18;
    check(idLength > 0 && idLength <= MAX_ID_BYTES, 'bad credential id');
    check(bytes.length > at + idLength, 'bad authenticator data');
    result.id = bytes.subarray(at, at + idLength).toString('base64url');
    const [cose, next] = readCbor(bytes, at + idLength);
    Object.assign(result, readPublicKey(cose));
    at = next;
  }
  if (flags & 0x80) {
    const [extensions, next] = readCbor(bytes, at);
    check(extensions instanceof Map, 'bad authenticator data');
    at = next;
  }
  check(at === bytes.length, 'bad authenticator data');
  return result;
}

function readCredential(credential) {
  check(credential !== null && typeof credential === 'object', 'no passkey sent');
  const { id, rawId, type, response } = credential;
  check(type === 'public-key', 'not a passkey');
  check(fromBase64url(id, 'credential id').length <= MAX_ID_BYTES, 'bad credential id');
  check(rawId === undefined || rawId === id, 'bad credential id');
  check(response !== null && typeof response === 'object', 'no passkey sent');
  return { id, response };
}

/**
 * Check a new passkey. The caller must still use up `challenge`.
 *
 * @param {object} credential - PublicKeyCredential.toJSON() from the browser
 * @param {{ rpId: string, isOurOrigin: (origin: string) => boolean }} site
 */
export function readRegistration(credential, { rpId, isOurOrigin }) {
  const { id, response } = readCredential(credential);
  const { challenge } = readClientData(response.clientDataJSON, 'webauthn.create', isOurOrigin);
  const bytes = fromBase64url(response.attestationObject, 'attestation');
  const [attestation, end] = readCbor(bytes);
  check(attestation instanceof Map && end === bytes.length, 'bad attestation');
  const authData = attestation.get('authData');
  check(Buffer.isBuffer(authData), 'bad attestation');
  const passkey = readAuthenticatorData(authData, rpId);
  check(passkey.id === id, 'bad credential id');
  const transports = (Array.isArray(response.transports) ? response.transports : [])
    .filter((name) => typeof name === 'string' && /^[a-z-]{1,20}$/.test(name))
    .slice(0, 8);
  return { ...passkey, transports, challenge };
}

/**
 * Check a login with a passkey. The caller must use up `challenge`, look the
 * passkey up by `id`, and call `isSignedBy` with its stored key.
 */
export function readAssertion(credential, { rpId, isOurOrigin }) {
  const { id, response } = readCredential(credential);
  const client = readClientData(response.clientDataJSON, 'webauthn.get', isOurOrigin);
  const authData = fromBase64url(response.authenticatorData, 'authenticator data');
  const { signCount, syncable, synced } = readAuthenticatorData(authData, rpId);
  const signature = fromBase64url(response.signature, 'signature');
  const signed = Buffer.concat([authData, client.hash]);
  return {
    id,
    challenge: client.challenge,
    signCount,
    syncable,
    synced,
    userHandle: response.userHandle ?? null,
    isSignedBy(publicKey, algorithm) {
      const key = { key: Buffer.from(publicKey, 'base64'), format: 'der', type: 'spki' };
      try {
        return verify(algorithm === EDDSA ? null : 'sha256', signed, key, signature);
      } catch {
        return false;
      }
    },
  };
}
