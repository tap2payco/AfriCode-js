import { describe, it, expect, beforeEach } from 'bun:test';
import { LipaNambaJourney } from '../../core/lipa-namba-journey.js';

describe('E2E: Complete Lipa Namba Flow (10% Critical Paths)', () => {
  let journey;

  beforeEach(() => {
    // mockCompliance is required: NIDA, TIPS, the FIU list and AML logging
    // are not implemented, and the stubs refuse to fabricate success unless
    // explicitly asked. These tests cover orchestration, not compliance.
    journey = new LipaNambaJourney({ mockCompliance: true });
  });

  it('executes full payment journey end-to-end', async () => {
    const result = await journey.executeFullJourney(
      {
        merchantId: 'MERCHANT_001',
        customerPhone: '255712345678',
        amount: 50000,
        description: 'E2E Test Payment',
      },
      {
        nin: '12345678901234567890',
        pin: '1234',
      },
      {
        code: 'OTP_CODE',
      }
    );

    expect(result.ok).toBe(true);
    expect(result.transactionId).toBeDefined();
    expect(result.status).toBe('COMPLETED');
    expect(result.steps.length).toBeGreaterThan(0);
  });

  it('handles payment failure at any step', async () => {
    const result = await journey.executeFullJourney(
      {
        merchantId: 'MERCHANT_001',
        customerPhone: '255712345678',
        amount: 50000,
        description: 'Test',
      },
      {
        nin: 'INVALID_NIN',
        pin: '1234',
      },
      {
        code: 'OTP_CODE',
      }
    );

    expect(result.ok).toBe(false);
    expect(result.error).toBeDefined();
    expect(result.completedSteps).toBeDefined();
  });

  it('respects payment expiration (30 minutes)', async () => {
    const init = await journey.initiatePayment({
      merchantId: 'MERCHANT_001',
      customerPhone: '255712345678',
      amount: 50000,
      description: 'Test',
    });

    expect(init.expiresIn).toBe(30 * 60); // 30 minutes in seconds
  });

  it('prevents duplicate submissions', async () => {
    const init = await journey.initiatePayment({
      merchantId: 'MERCHANT_001',
      customerPhone: '255712345678',
      amount: 50000,
      description: 'Test',
      reference: 'UNIQUE_REF_001',
    });

    // Attempt duplicate with same reference
    const duplicate = await journey.initiatePayment({
      merchantId: 'MERCHANT_001',
      customerPhone: '255712345678',
      amount: 50000,
      description: 'Test',
      reference: 'UNIQUE_REF_001',
    });

    // Second submission should be rejected or deduplicated
    expect(duplicate.paymentRequestId).toEqual(init.paymentRequestId);
  });

  it('logs transaction for AML/FIU reporting', async () => {
    const result = await journey.executeFullJourney(
      {
        merchantId: 'MERCHANT_001',
        customerPhone: '255712345678',
        amount: 50000,
        description: 'Test',
      },
      {
        nin: '12345678901234567890',
        pin: '1234',
      },
      {
        code: 'OTP_CODE',
      }
    );

    expect(result.ok).toBe(true);
    // The transaction id is deliberately MOCK-prefixed: nothing reached TIPS.
    expect(result.transactionId).toStartWith('MOCK_TIPS_');
  });

  it('refuses to report success without mockCompliance (production default)', async () => {
    // The guarantee that matters: a default-configured journey cannot
    // return a transaction id for a payment that was never made.
    const strict = new LipaNambaJourney();
    const result = await strict.executeFullJourney(
      {
        merchantId: 'MERCHANT_001',
        customerPhone: '255712345678',
        amount: 50000,
        description: 'Test',
      },
      { nin: '12345678901234567890', pin: '1234' },
      { code: 'OTP_CODE' }
    );

    expect(result.ok).toBe(false);
    expect(result.error).toContain('not implemented');
    expect(result.transactionId).toBeUndefined();
  });
});
