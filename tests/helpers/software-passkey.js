/** A passkey device in software, which can also lie, for testing the server. */
import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto';

const sha256 = (data) => createHash('sha256').update(data).digest();
const b64 = (data) => Buffer.from(data).toString('base64url');

/** The CBOR that devices write, for numbers, bytes, text and maps. */
export function cbor(value) {
  const head = (kind, size) => {
    if (size < 24) {
      return Buffer.from([(kind << 5) | size]);
    }
    if (size < 256) {
      return Buffer.from([(kind << 5) | 24, size]);
    }
    return Buffer.from([(kind << 5) | 25, size >> 8, size & 255]);
  };
  if (typeof value === 'number') {
    return value >= 0 ? head(0, value) : head(1, -1 - value);
  }
  if (typeof value === 'string') {
    return Buffer.concat([head(3, Buffer.byteLength(value)), Buffer.from(value)]);
  }
  if (value instanceof Map) {
    return Buffer.concat([head(5, value.size), ...[...value].flat().map(cbor)]);
  }
  return Buffer.concat([head(2, value.length), value]);
}

const KINDS = {
  '-7': ['ec', { namedCurve: 'P-256' }],
  '-8': ['ed25519', {}],
  '-257': ['rsa', { modulusLength: 2048 }],
};

export class SoftwarePasskey {
  constructor({ origin = 'https://shop.example', algorithm = -7, counts = false } = {}) {
    Object.assign(this, { origin, algorithm, counts, signCount: 0 });
    this.id = randomBytes(32);
    this.keys = generateKeyPairSync(...KINDS[algorithm]);
  }

  publicKey() {
    const jwk = this.keys.publicKey.export({ format: 'jwk' });
    const part = (name) => Buffer.from(jwk[name], 'base64url');
    const fields = {
      '-7': () => [
        [1, 2],
        [3, -7],
        [-1, 1],
        [-2, part('x')],
        [-3, part('y')],
      ],
      '-8': () => [
        [1, 1],
        [3, -8],
        [-1, 6],
        [-2, part('x')],
      ],
      '-257': () => [
        [1, 3],
        [3, -257],
        [-1, part('n')],
        [-2, part('e')],
      ],
    };
    return cbor(new Map(fields[this.algorithm]()));
  }

  authenticatorData(rpId, lies, credential = Buffer.alloc(0)) {
    if (this.counts) {
      this.signCount++;
    }
    const count = Buffer.alloc(4);
    count.writeUInt32BE(lies.signCount ?? this.signCount);
    const flags = lies.flags ?? (credential.length > 0 ? 0x5d : 0x1d);
    return Buffer.concat([sha256(lies.rpId ?? rpId), Buffer.from([flags]), count, credential]);
  }

  clientData(type, challenge, lies) {
    return Buffer.from(
      JSON.stringify({ type, challenge, origin: this.origin, crossOrigin: false, ...lies.client })
    );
  }

  /** Answer navigator.credentials.create() */
  create(options, lies = {}) {
    this.handle = options.user.id;
    const length = Buffer.alloc(2);
    length.writeUInt16BE(this.id.length);
    const authData = this.authenticatorData(
      options.rp.id,
      lies,
      Buffer.concat([Buffer.alloc(16), length, this.id, lies.publicKey ?? this.publicKey()])
    );
    const attestation = new Map([
      ['fmt', 'none'],
      ['attStmt', new Map()],
      ['authData', authData],
    ]);
    return {
      id: lies.id ?? b64(this.id),
      rawId: lies.id ?? b64(this.id),
      type: 'public-key',
      response: {
        clientDataJSON: b64(this.clientData('webauthn.create', options.challenge, lies)),
        attestationObject: b64(lies.attestation ?? cbor(attestation)),
        transports: ['internal', 'hybrid'],
      },
    };
  }

  /** Answer navigator.credentials.get() */
  get(options, lies = {}) {
    const authData = this.authenticatorData(options.rpId, lies);
    const client = this.clientData('webauthn.get', options.challenge, lies);
    const signature = sign(
      this.algorithm === -8 ? null : 'sha256',
      Buffer.concat([authData, sha256(client)]),
      lies.key ?? this.keys.privateKey
    );
    return {
      id: lies.id ?? b64(this.id),
      type: 'public-key',
      response: {
        clientDataJSON: b64(client),
        authenticatorData: b64(authData),
        signature: b64(signature),
        userHandle: lies.handle === undefined ? this.handle : lies.handle,
      },
    };
  }
}
