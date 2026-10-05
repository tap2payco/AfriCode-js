/**
 * Payment Engine
 * Orchestrates NIDA verification and TIPS transactions
 */

import { getPrivateKey, getPublicKey } from './crypto-keys.js';

/**
 * Initiate NIDA Transaction
 * Signs request with Ed25519 private key
 */
export async function initiateNIDATx({ nin, pin }) {
    try {
        const timestamp = Date.now();
        const payload = { nin, pin, timestamp };

        // Sign the payload
        const signature = await signRequest(payload, getPrivateKey());

        // Call NIDA CIG endpoint
        const response = await fetch(process.env.NIDA_ENDPOINT || 'https://api.nida.go.tz/cig/verify', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Signature': signature,
                'X-Client-Id': 'africode-kiosk-v5'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        // Verify NIDA's signature on response
        const isValid = await verifySignature(data, data.signature, getPublicKey());
        if (!isValid) {
            console.error('[NIDA] Invalid signature from NIDA server');
            return { ok: false, error: 'NIDA_SIGNATURE_INVALID' };
        }

        return { ok: true, user: data.user };
    } catch (error) {
        console.error('[NIDA] Error:', error.message);
        return { ok: false, error: error.message };
    }
}

/**
 * Initiate TIPS Transaction
 * Creates P2P payment instruction
 */
export async function initiateTIPSTx({ merchantId, nin, amount, reference }) {
    try {
        const timestamp = new Date().toISOString();
        const txPayload = {
            transactionType: 'P2P',
            senderNIN: nin,
            recipientMerchantId: merchantId,
            amount,
            currency: 'TZS',
            reference,
            timestamp
        };

        // Sign with merchant private key
        const signature = await signRequest(txPayload, getPrivateKey());

        // Call TIPS endpoint
        const response = await fetch(process.env.TIPS_ENDPOINT || 'https://api.tips.go.tz/p2p/initiate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Signature': signature,
                'X-Merchant-Id': merchantId
            },
            body: JSON.stringify(txPayload)
        });

        const data = await response.json();

        if (!data.ok) {
            return { ok: false, error: data.error };
        }

        // Log transaction for AML/FIU reporting
        await logAMLTransaction(data.transactionId, txPayload);

        return { 
            ok: true, 
            transactionId: data.transactionId,
            reference: data.reference 
        };

    } catch (error) {
        console.error('[TIPS] Error:', error.message);
        return { ok: false, error: error.message };
    }
}

/**
 * Sign request using Ed25519
 */
async function signRequest(payload, privateKey) {
    const message = JSON.stringify(payload);
    const encoded = new TextEncoder().encode(message);
    const signature = await crypto.subtle.sign('Ed25519', privateKey, encoded);
    return Buffer.from(signature).toString('hex');
}

/**
 * Verify signature using Ed25519
 */
async function verifySignature(data, signature, publicKey) {
    try {
        const message = JSON.stringify(data);
        const encoded = new TextEncoder().encode(message);
        const sig = Buffer.from(signature, 'hex');
        
        return await crypto.subtle.verify('Ed25519', publicKey, sig, encoded);
    } catch {
        return false;
    }
}

/**
 * Log transaction for AML/FIU reporting
 */
async function logAMLTransaction(transactionId, _payload) {
    // In production, this would queue the transaction for FIU reporting
    console.log('[AML] Queued transaction for FIU reporting:', transactionId);
}
