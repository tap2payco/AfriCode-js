/**
 * Tokens, one-time codes and encryption for the built-in accounts.
 *
 * @module core/server/auth/crypto
 */
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';

import { authSettings } from './settings.js';

/** An unguessable token (256 bits). Only its hash is ever stored. */
export function newToken() {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token) {
  return createHash('sha256').update(String(token)).digest('hex');
}

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function toBase32(bytes) {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of bytes) {
    value = ((value << 8) | byte) & 0xffff;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += BASE32[(value >>> bits) & 31];
    }
  }
  return bits > 0 ? out + BASE32[(value << (5 - bits)) & 31] : out;
}

const STEP_MS = 30_000;

export function totpCode(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac('sha1', secret).update(counter).digest();
  const offset = digest[19] & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

/** The time step a code is valid for, allowing 30 seconds of clock drift, or null. */
export function matchTotp(secret, code, now = Date.now()) {
  const current = Math.floor(now / STEP_MS);
  let match = null;
  for (const step of [current - 1, current, current + 1]) {
    if (timingSafeEqual(Buffer.from(totpCode(secret, step)), Buffer.from(code))) {
      match = step;
    }
  }
  return match;
}

/** Codes to use when the phone is lost: 80 bits each, shown once. */
export function newRecoveryCodes(count = 10) {
  return Array.from({ length: count }, () => toBase32(randomBytes(10)).match(/.{4}/g).join('-'));
}

export function normalizeRecoveryCode(code) {
  return code.toUpperCase().replace(/[^A-Z2-7]/g, '');
}

function encryptionKey() {
  const secret = process.env.AUTH_SECRET || authSettings().secret;
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error(
      'Two-factor login needs AUTH_SECRET: 32 or more random characters, the same on every server. ' +
        'Create one with: openssl rand -base64 32'
    );
  }
  return Buffer.from(hkdfSync('sha256', secret, '', 'africode two-factor secrets', 32));
}

/** Encrypt for storage. `owner` is bound in, so a value cannot be moved to another user. */
export function encrypt(bytes, owner) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv).setAAD(Buffer.from(owner));
  const data = Buffer.concat([cipher.update(bytes), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64');
}

export function decrypt(value, owner) {
  const raw = Buffer.from(value, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), raw.subarray(0, 12), {
    authTagLength: 16,
  });
  decipher.setAAD(Buffer.from(owner)).setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
}
