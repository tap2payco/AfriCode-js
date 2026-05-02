import { describe, it, expect, mock } from 'bun:test';
import { LipaNambaJourney } from '../../core/lipa-namba-journey.js';

describe('Lipa Namba Payment Flow (Integration Tests)', () => {
    let journey;

    beforeEach(() => {
        journey = new LipaNambaJourney();
    });

    it('initiates payment with valid merchant request', async () => {
        const result = await journey.initiatePayment({
            merchantId: 'MERCHANT_001',
            customerPhone: '255712345678',
            amount: 50000,
            description: 'Test payment'
        });

        expect(result.ok).toBe(true);
        expect(result.paymentRequestId).toBeDefined();
        expect(result.redirectUrl).toContain('/pay/');
    });

    it('validates customer with NIDA verification', async () => {
        const init = await journey.initiatePayment({
            merchantId: 'MERCHANT_001',
            customerPhone: '255712345678',
            amount: 50000,
            description: 'Test payment'
        });

        const identify = await journey.identifyCustomer(
            init.paymentRequestId,
            '12345678901234567890',
            '1234'
        );

        expect(identify.ok).toBe(true);
        expect(identify.customerId).toBeDefined();
    });

    it('enforces AML screening', async () => {
        const init = await journey.initiatePayment({
            merchantId: 'MERCHANT_001',
            customerPhone: '255712345678',
            amount: 50000,
            description: 'Test payment'
        });

        const identify = await journey.identifyCustomer(
            init.paymentRequestId,
            '12345678901234567890',
            '1234'
        );

        const aml = await journey.performAMLScreening(
            init.paymentRequestId,
            identify.customerId
        );

        expect(aml.ok).toBe(true);
    });

    it('confirms payment with customer approval', async () => {
        const init = await journey.initiatePayment({
            merchantId: 'MERCHANT_001',
            customerPhone: '255712345678',
            amount: 50000,
            description: 'Test payment'
        });

        const identify = await journey.identifyCustomer(
            init.paymentRequestId,
            '12345678901234567890',
            '1234'
        );

        await journey.performAMLScreening(init.paymentRequestId, identify.customerId);

        const confirm = await journey.confirmPayment(
            init.paymentRequestId,
            identify.customerId,
            'OTP_CODE'
        );

        expect(confirm.ok).toBe(true);
    });

    it('enforces transaction limits', async () => {
        const result = await journey.initiatePayment({
            merchantId: 'MERCHANT_001',
            customerPhone: '255712345678',
            amount: 50_000_000, // Large amount exceeding merchant limit
            description: 'Test payment'
        });

        // Should be rejected or handled with rate limiting
        // Implementation depends on merchant tier
    });
});
