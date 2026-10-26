import { describe, it, expect, mock, beforeEach, beforeAll } from 'bun:test';
import { generateKeyPairSync, sign } from 'crypto';
import { NIDACIGMiddleware } from '../../core/nida-cig-middleware.js';

/**
 * These tests use real Ed25519 keys.
 *
 * They previously passed the string 'mock-key' and asserted that a response
 * carrying the literal signature 'mock-signature' was accepted — which tested
 * the bypass inside _verifySignature rather than any MITM protection. With the
 * bypass removed, the signature path is exercised for real: responses are
 * signed with NIDA's private key, and forged ones must be rejected.
 */
describe('NIDA CIG Middleware (Integration Tests)', () => {
  let middleware;
  let clientKeys;
  let nidaKeys;

  const pem = (key, type) => key.export({ type, format: 'pem' });

  beforeAll(() => {
    const client = generateKeyPairSync('ed25519');
    const nida = generateKeyPairSync('ed25519');
    clientKeys = {
      privateKeyPem: pem(client.privateKey, 'pkcs8'),
      publicKeyPem: pem(client.publicKey, 'spki'),
    };
    nidaKeys = {
      privateKey: nida.privateKey,
      publicKeyPem: pem(nida.publicKey, 'spki'),
    };
  });

  /** Build a response signed the way the real CIG endpoint would sign it. */
  const signedResponse = (payload, { signingKey = nidaKeys.privateKey } = {}) => ({
    ok: true,
    json: () =>
      Promise.resolve({
        payload,
        signature: sign(null, Buffer.from(JSON.stringify(payload), 'utf8'), signingKey).toString(
          'base64'
        ),
      }),
  });

  beforeEach(() => {
    middleware = new NIDACIGMiddleware({
      endpoint: 'https://api.nida.go.tz/cig',
      clientId: 'test-client',
      privateKeyPem: clientKeys.privateKeyPem,
      publicKeyPem: clientKeys.publicKeyPem,
      nidaPublicKeyPem: nidaKeys.publicKeyPem,
    });
  });

  it('creates signed request with timestamp and nonce', async () => {
    const signedRequest = await middleware.createSignedRequest({
      operation: 'verify_nin',
      nin: '12345678901234567890',
    });

    expect(signedRequest.payload.timestamp).toBeDefined();
    expect(signedRequest.payload.nonce).toBeDefined();
    expect(signedRequest.headers['X-Signature']).toBeDefined();
    // 64-byte Ed25519 signature, base64-encoded
    expect(Buffer.from(signedRequest.signature, 'base64')).toHaveLength(64);
  });

  it('produces a different signature per request (nonce is in the payload)', async () => {
    const a = await middleware.createSignedRequest({
      operation: 'verify_nin',
      nin: '1'.repeat(20),
    });
    const b = await middleware.createSignedRequest({
      operation: 'verify_nin',
      nin: '1'.repeat(20),
    });
    expect(a.signature).not.toBe(b.signature);
  });

  it('refuses to sign with an unusable private key rather than sending unsigned', async () => {
    // All four config keys present (the constructor requires them), but the
    // private key is the old 'mock-key' placeholder.
    const unusable = new NIDACIGMiddleware({
      clientId: 'x',
      privateKeyPem: 'mock-key',
      publicKeyPem: clientKeys.publicKeyPem,
      nidaPublicKeyPem: nidaKeys.publicKeyPem,
    });
    await expect(unusable.createSignedRequest({ operation: 'verify_nin' })).rejects.toThrow(
      /not a readable private key|Failed to create signed request/i
    );
  });

  it('refuses to sign with a non-Ed25519 key', async () => {
    const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const wrongAlgo = new NIDACIGMiddleware({
      clientId: 'x',
      privateKeyPem: privateKey.export({ type: 'pkcs8', format: 'pem' }),
      publicKeyPem: clientKeys.publicKeyPem,
      nidaPublicKeyPem: nidaKeys.publicKeyPem,
    });
    await expect(wrongAlgo.createSignedRequest({ operation: 'verify_nin' })).rejects.toThrow(
      /Ed25519|Failed to create signed request/i
    );
  });

  it('validates NIN format before sending', async () => {
    expect(() => middleware.verifyNIN('invalid', '1234')).toThrow();
  });

  it('handles NIDA API errors gracefully', async () => {
    global.fetch = mock(() =>
      Promise.resolve({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ error: 'Unauthorized' }),
      })
    );

    await expect(middleware.verifyNIN('12345678901234567890', '1234')).rejects.toThrow();
  });

  it('accepts a response correctly signed by NIDA', async () => {
    global.fetch = mock(() =>
      Promise.resolve(
        signedResponse({
          verified: true,
          firstName: 'John',
          lastName: 'Doe',
          timestamp: new Date().toISOString(),
        })
      )
    );

    const result = await middleware.verifyNIN('12345678901234567890', '1234');
    expect(result.verified).toBe(true);
  });

  it('rejects a response whose signature is forged (MITM)', async () => {
    // Signed with an attacker's key rather than NIDA's
    const attacker = generateKeyPairSync('ed25519');
    global.fetch = mock(() =>
      Promise.resolve(
        signedResponse(
          { verified: true, firstName: 'Mallory', timestamp: new Date().toISOString() },
          { signingKey: attacker.privateKey }
        )
      )
    );

    await expect(middleware.verifyNIN('12345678901234567890', '1234')).rejects.toThrow(
      /signature verification failed/i
    );
  });

  it('rejects a response whose payload was altered after signing', async () => {
    global.fetch = mock(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            // signature covers verified:false, payload says true
            payload: { verified: true, timestamp: new Date().toISOString() },
            signature: sign(
              null,
              Buffer.from(JSON.stringify({ verified: false }), 'utf8'),
              nidaKeys.privateKey
            ).toString('base64'),
          }),
      })
    );

    await expect(middleware.verifyNIN('12345678901234567890', '1234')).rejects.toThrow(
      /signature verification failed/i
    );
  });

  it('no longer honours the removed mock-signature bypass', async () => {
    global.fetch = mock(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            payload: { verified: true, timestamp: new Date().toISOString() },
            signature: 'mock-signature',
          }),
      })
    );

    await expect(middleware.verifyNIN('12345678901234567890', '1234')).rejects.toThrow(
      /signature verification failed/i
    );
  });
});
