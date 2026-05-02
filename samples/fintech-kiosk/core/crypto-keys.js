/**
 * Crypto Keys
 * Manages Ed25519 keys for NIDA and TIPS signing
 * 
 * In production, load from secure key management service
 */

// Demo keys (DO NOT USE IN PRODUCTION)
const DEMO_PRIVATE_KEY = null; // Load from env: process.env.PRIVATE_KEY
const DEMO_PUBLIC_KEY = null;  // Load from env: process.env.PUBLIC_KEY

export function getPrivateKey() {
    if (!DEMO_PRIVATE_KEY) {
        throw new Error('PRIVATE_KEY not configured');
    }
    return DEMO_PRIVATE_KEY;
}

export function getPublicKey() {
    if (!DEMO_PUBLIC_KEY) {
        throw new Error('PUBLIC_KEY not configured');
    }
    return DEMO_PUBLIC_KEY;
}
