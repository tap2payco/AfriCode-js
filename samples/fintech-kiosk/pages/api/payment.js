/**
 * Payment API Route: POST /api/payment/initiate
 * Validates merchant, initiates transaction, calls NIDA & TIPS
 */

import { validateCompliance } from '../middleware/compliance-check.js';
import { getMerchantData } from '../core/merchant-service.js';
import { initiateNIDATx, initiateTIPSTx } from '../core/payment-engine.js';

export async function POST(request) {
    try {
        // Parse and validate request
        const body = await request.json();
        const { merchantId, amount, nin, pin } = body;

        // Step 1: Validate merchant exists and is authorized
        const merchant = await getMerchantData(merchantId);
        if (!merchant) {
            return new Response(
                JSON.stringify({ ok: false, error: 'MERCHANT_NOT_FOUND' }),
                { status: 404 }
            );
        }

        // Step 2: Check compliance (AML screening, transaction limits)
        const complianceCheck = await validateCompliance(nin, amount);
        if (!complianceCheck.ok) {
            console.log('[AML] Transaction blocked:', complianceCheck.reason);
            return new Response(
                JSON.stringify({ ok: false, error: complianceCheck.reason, code: 'AML_BLOCKED' }),
                { status: 403 }
            );
        }

        // Step 3: Verify NIDA identity
        console.log('[NIDA] Verifying identity...');
        const nidaResult = await initiateNIDATx({ nin, pin });
        if (!nidaResult.ok) {
            return new Response(
                JSON.stringify({ ok: false, error: 'NIDA_VERIFICATION_FAILED' }),
                { status: 401 }
            );
        }

        // Step 4: Initiate TIPS transaction
        console.log('[TIPS] Creating transaction...');
        const tipsResult = await initiateTIPSTx({
            merchantId,
            nin,
            amount,
            reference: `LN-${Date.now()}`
        });

        if (!tipsResult.ok) {
            return new Response(
                JSON.stringify({ ok: false, error: 'TIPS_TRANSACTION_FAILED' }),
                { status: 500 }
            );
        }

        // Return transaction details
        return new Response(
            JSON.stringify({
                ok: true,
                transactionId: tipsResult.transactionId,
                reference: tipsResult.reference,
                timestamp: new Date().toISOString(),
                status: 'PENDING'
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );

    } catch (error) {
        console.error('[ERROR]', error);
        return new Response(
            JSON.stringify({ ok: false, error: 'INTERNAL_SERVER_ERROR' }),
            { status: 500 }
        );
    }
}
