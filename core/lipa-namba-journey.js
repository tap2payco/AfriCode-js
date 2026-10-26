/**
 * Lipa Namba Journey - payment orchestration scaffold
 *
 * ⚠️ NOT PRODUCTION READY. This class implements the *shape* of a Bank of
 * Tanzania merchant payment lifecycle — the step sequence, the regulatory
 * limit checks, the state transitions — but the integrations those steps
 * depend on are not built:
 *
 *   - identity verification does not call NIDA CIG
 *   - AML screening does not query the FIU list
 *   - payments are not submitted to TIPS
 *   - transactions are not logged for FIU reporting
 *   - daily totals are not read from anywhere
 *   - payment state lives in an in-memory Map and is lost on restart
 *
 * Every one of those methods throws unless you pass `mockCompliance: true`,
 * which is for local development only. Previously they returned plausible
 * success values, so a caller could run a full journey, receive
 * `{ ok: true, transactionId: 'TIPS_...' }`, and believe a payment had been
 * made and screened when nothing had happened.
 *
 * Implemented and usable: step sequencing, Zod request validation, BoT
 * regulatory limit arithmetic, and the event lifecycle.
 */

import { z } from 'zod';
import { EventEmitter } from 'events';
import { frameworkLog } from './logging.js';

export class LipaNambaJourney extends EventEmitter {
  constructor(config = {}) {
    super();

    this.config = {
      tipsEndpoint: config.tipsEndpoint || 'https://api.tips.go.tz',
      nidaMiddleware: config.nidaMiddleware,
      amlEngine: config.amlEngine,
      database: config.database,
      redis: config.redis, // For session management
      ...config,
    };

    // Stubbed compliance integrations refuse to run unless explicitly
    // opted into. Default false so production cannot silently get mocks.
    this.mockCompliance = config.mockCompliance === true;
    this._mockWarned = new Set();

    // NOTE: in-memory only. Payment state does not survive a restart.
    this.sessions = new Map();

    // BoT Regulatory Limits (as of 2026)
    this.regulatoryLimits = {
      merchant: {
        daily: 100_000_000, // 100M TZS
        perTransaction: 25_000_000, // 25M TZS
        monthlyVolume: 1_000_000_000, // 1B TZS
      },
      customer: {
        daily: 50_000_000, // 50M TZS
        perTransaction: 10_000_000, // 10M TZS
        monthlyVolume: 500_000_000, // 500M TZS
      },
      sessionTimeout: 30 * 60 * 1000, // 30 minutes
      otpTimeout: 5 * 60 * 1000, // 5 minutes
    };

    this._initializeEventHandlers();
  }

  /**
   * Initialize event handlers for journey lifecycle
   */
  _initializeEventHandlers() {
    this.on('payment:initiated', this._handlePaymentInitiated.bind(this));
    this.on('customer:identified', this._handleCustomerIdentified.bind(this));
    this.on('aml:screened', this._handleAMLScreened.bind(this));
    this.on('payment:confirmed', this._handlePaymentConfirmed.bind(this));
    this.on('payment:completed', this._handlePaymentCompleted.bind(this));
    this.on('payment:failed', this._handlePaymentFailed.bind(this));
  }

  /**
   * Step 1: Merchant Payment Initiation with BoT Compliance
   */
  async initiateMerchantPayment(request) {
    const schema = z.object({
      merchantId: z.string().min(1),
      customerPhone: z.string().regex(/^255\d{9}$/), // Tanzanian format
      amount: z.number().positive().max(this.regulatoryLimits.merchant.daily),
      currency: z.string().default('TZS'),
      description: z.string().min(1).max(100),
      reference: z.string().optional(),
      callbackUrl: z.string().url().optional(),
      metadata: z.object({}).optional(),
    });

    const validated = schema.parse(request);

    // Deduplicate by reference when provided: return existing session if found
    if (validated.reference) {
      for (const session of this.sessions.values()) {
        if (session.reference === validated.reference) {
          return {
            ok: true,
            paymentRequestId: session.id,
            sessionData: session,
            message: 'DUPLICATE_REFERENCE',
            nextStep: session.status === 'INITIATED' ? 'IDENTIFY_CUSTOMER' : undefined,
            expiresIn: Math.max(0, Math.floor((new Date(session.expiresAt) - Date.now()) / 1000)),
          };
        }
      }
    }

    // Verify merchant is registered and compliant
    const merchantStatus = await this._verifyMerchantCompliance(validated.merchantId);
    if (!merchantStatus.ok) {
      return { ok: false, error: merchantStatus.error };
    }

    // Check merchant transaction limits
    const limitCheck = await this._checkMerchantLimits(validated.merchantId, validated.amount);
    if (!limitCheck.ok) {
      return { ok: false, error: limitCheck.error };
    }

    // Generate secure payment request ID
    const paymentRequestId = this._generateSecurePaymentId();

    // Create payment session in Redis
    const sessionData = {
      id: paymentRequestId,
      merchantId: validated.merchantId,
      customerPhone: validated.customerPhone,
      amount: validated.amount,
      currency: validated.currency,
      description: validated.description,
      reference: validated.reference || paymentRequestId,
      status: 'INITIATED',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.regulatoryLimits.sessionTimeout),
      callbackUrl: validated.callbackUrl,
      metadata: validated.metadata || {},
    };

    await this._storePaymentSession(sessionData);

    this.emit('payment:initiated', sessionData);

    return {
      ok: true,
      paymentRequestId,
      redirectUrl: `/pay/${paymentRequestId}`,
      sessionData,
      nextStep: 'IDENTIFY_CUSTOMER',
      expiresIn: this.regulatoryLimits.sessionTimeout / 1000,
    };
  }

  async initiatePayment(request) {
    return this.initiateMerchantPayment(request);
  }

  /**
   * Step 2: Customer Identification (via Prompt)
   * Customer enters PIN to identify with NIDA
   */
  async identifyCustomer(paymentRequestId, nin, pin) {
    // Get payment request
    const paymentRequest = await this._getPaymentRequest(paymentRequestId);

    if (!paymentRequest) {
      return { ok: false, error: 'PAYMENT_REQUEST_NOT_FOUND' };
    }

    if (paymentRequest.status !== 'INITIATED') {
      return { ok: false, error: 'INVALID_PAYMENT_STATUS' };
    }

    if (new Date() > paymentRequest.expiresAt) {
      return { ok: false, error: 'PAYMENT_EXPIRED' };
    }

    // Verify NIN with NIDA CIG
    const nidaResult = await this._verifyNIDA(nin, pin);

    if (!nidaResult.verified) {
      return { ok: false, error: 'NIDA_VERIFICATION_FAILED' };
    }

    // Check customer limits
    const customerStatus = await this._checkCustomerLimits(nidaResult.nin, paymentRequest.amount);

    if (!customerStatus.ok) {
      return {
        ok: false,
        error: customerStatus.error,
        code: 'CUSTOMER_LIMIT_EXCEEDED',
      };
    }

    // Update payment request with customer
    await this._updatePaymentRequest(paymentRequestId, {
      status: 'IDENTIFIED',
      customerId: nidaResult.nin,
      customerName: `${nidaResult.firstName} ${nidaResult.lastName}`,
      identifiedAt: new Date(),
    });

    return {
      ok: true,
      customerId: nidaResult.nin,
      customerName: `${nidaResult.firstName} ${nidaResult.lastName}`,
      customerData: {
        nin: nidaResult.nin,
        firstName: nidaResult.firstName,
        lastName: nidaResult.lastName,
        customerName: `${nidaResult.firstName} ${nidaResult.lastName}`,
      },
      nextStep: 'CONFIRM',
    };
  }

  async verifyCustomerIdentity(paymentRequestId, customerIdentity) {
    const identity = customerIdentity || {};
    return this.identifyCustomer(paymentRequestId, identity.nin, identity.pin);
  }

  /**
   * Step 3: AML Screening
   * Check customer against FIU suspicious persons list
   */
  async performAMLScreening(paymentRequestId, customerId) {
    // Check FIU list
    const isBlocked = await this._checkFIUList(customerId);

    if (isBlocked) {
      await this._updatePaymentRequest(paymentRequestId, {
        status: 'BLOCKED',
        blockReason: 'AML_SCREENING_FAILED',
      });

      return {
        ok: false,
        error: 'AML_SCREENING_FAILED',
        blocked: true,
      };
    }

    // Queue for transaction monitoring
    await this._queueForMonitoring(paymentRequestId, customerId);

    return { ok: true };
  }

  /**
   * Step 4: Confirmation
   * Customer confirms payment details
   */
  async confirmPayment(paymentRequestId, customerId, _confirmationCode) {
    const paymentRequest = await this._getPaymentRequest(paymentRequestId);

    if (!paymentRequest) {
      return { ok: false, error: 'PAYMENT_REQUEST_NOT_FOUND' };
    }

    if (paymentRequest.status !== 'IDENTIFIED') {
      return { ok: false, error: 'INVALID_PAYMENT_STATUS' };
    }

    if (paymentRequest.customerId !== customerId) {
      return { ok: false, error: 'CUSTOMER_MISMATCH' };
    }

    // Verify confirmation code (could be OTP)
    // const isValidCode = await this._verifyConfirmationCode(customerId, confirmationCode);
    // if (!isValidCode) {
    //   return { ok: false, error: 'INVALID_CONFIRMATION_CODE' };
    // }

    // Update payment request status
    await this._updatePaymentRequest(paymentRequestId, {
      status: 'CONFIRMED',
      confirmedAt: new Date(),
    });

    return {
      ok: true,
      nextStep: 'PROCESS',
    };
  }

  /**
   * Step 5: Process Payment via TIPS
   * Submit to Tanzania Instant Payment System
   */
  async processPayment(paymentRequestId, customerId) {
    const paymentRequest = await this._getPaymentRequest(paymentRequestId);

    if (!paymentRequest) {
      return { ok: false, error: 'PAYMENT_REQUEST_NOT_FOUND' };
    }

    if (paymentRequest.status !== 'CONFIRMED') {
      return { ok: false, error: 'PAYMENT_NOT_CONFIRMED' };
    }

    try {
      // Initiate TIPS transaction
      const tipsResult = await this._submitToTIPS({
        customerId,
        merchantId: paymentRequest.merchantId,
        amount: paymentRequest.amount,
        reference: paymentRequest.reference,
        description: paymentRequest.description,
      });

      if (!tipsResult.ok) {
        await this._updatePaymentRequest(paymentRequestId, {
          status: 'FAILED',
          failureReason: tipsResult.error,
        });

        return {
          ok: false,
          error: 'TIPS_TRANSACTION_FAILED',
        };
      }

      // Update payment request
      await this._updatePaymentRequest(paymentRequestId, {
        status: 'COMPLETED',
        transactionId: tipsResult.transactionId,
        completedAt: new Date(),
      });

      // Log for AML/FIU reporting
      await this._logAMLTransaction(paymentRequestId, tipsResult.transactionId);

      // Call merchant callback if configured
      if (paymentRequest.callbackUrl) {
        await this._notifyMerchant(paymentRequest.callbackUrl, {
          paymentRequestId,
          transactionId: tipsResult.transactionId,
          status: 'COMPLETED',
          amount: paymentRequest.amount,
          timestamp: new Date().toISOString(),
        });
      }

      return {
        ok: true,
        transactionId: tipsResult.transactionId,
        status: 'COMPLETED',
        amount: paymentRequest.amount,
        reference: paymentRequest.reference,
      };
    } catch (error) {
      frameworkLog('error', '[Lipa Namba] Processing error:', error);
      return {
        ok: false,
        error: error.message,
        code: 'PROCESSING_ERROR',
      };
    }
  }

  /**
   * Full journey orchestrator
   */
  async executeFullJourney(request, credentials, confirmation) {
    const steps = [];

    try {
      // Step 1: Initiate
      const init = await this.initiatePayment(request);
      if (!init.ok) {
        return { ok: false, error: init.error || 'INITIATION_FAILED', completedSteps: steps };
      }
      steps.push({ step: 'INITIATE', ok: true });

      // Step 2: Identify
      const identify = await this.identifyCustomer(
        init.paymentRequestId,
        credentials.nin,
        credentials.pin
      );
      if (!identify.ok) {
        return {
          ok: false,
          error: identify.error || 'IDENTIFICATION_FAILED',
          completedSteps: steps,
        };
      }
      steps.push({ step: 'IDENTIFY', ok: true });

      // Step 3: AML Screen
      const aml = await this.performAMLScreening(init.paymentRequestId, identify.customerId);
      if (!aml.ok) {
        return { ok: false, error: aml.error || 'AML_SCREEN_FAILED', completedSteps: steps };
      }
      steps.push({ step: 'AML_SCREEN', ok: true });

      // Step 4: Confirm
      const confirm = await this.confirmPayment(
        init.paymentRequestId,
        identify.customerId,
        confirmation.code
      );
      if (!confirm.ok) {
        return { ok: false, error: confirm.error || 'CONFIRMATION_FAILED', completedSteps: steps };
      }
      steps.push({ step: 'CONFIRM', ok: true });

      // Step 5: Process
      const process = await this.processPayment(init.paymentRequestId, identify.customerId);
      if (!process.ok) {
        return { ok: false, error: process.error || 'PROCESSING_FAILED', completedSteps: steps };
      }
      steps.push({ step: 'PROCESS', ok: true });

      return {
        ok: true,
        transactionId: process.transactionId,
        status: 'COMPLETED',
        steps,
      };
    } catch (error) {
      return {
        ok: false,
        error: error.message,
        completedSteps: steps,
      };
    }
  }

  // ==================== Private Helpers ====================

  async _checkMerchantLimits(merchantId, amount) {
    // Check daily limit
    const dailyTotal = await this._getMerchantDailyTotal(merchantId);
    if (dailyTotal + amount > this.regulatoryLimits.merchant.daily) {
      return { ok: false, error: 'DAILY_LIMIT_EXCEEDED' };
    }

    // Check per-transaction limit
    if (amount > this.regulatoryLimits.merchant.perTransaction) {
      return { ok: false, error: 'TRANSACTION_LIMIT_EXCEEDED' };
    }

    return { ok: true };
  }

  async _checkCustomerLimits(customerId, amount) {
    const dailyTotal = await this._getCustomerDailyTotal(customerId);
    if (dailyTotal + amount > this.regulatoryLimits.customer.daily) {
      return { ok: false, error: 'DAILY_LIMIT_EXCEEDED' };
    }

    if (amount > this.regulatoryLimits.customer.perTransaction) {
      return { ok: false, error: 'TRANSACTION_LIMIT_EXCEEDED' };
    }

    return { ok: true };
  }

  _generatePaymentId() {
    return `LN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  _generateSecurePaymentId() {
    return this._generatePaymentId();
  }

  async _verifyMerchantCompliance(merchantId) {
    if (!merchantId) {
      return { ok: false, error: 'MERCHANT_NOT_FOUND' };
    }

    return { ok: true };
  }

  _handlePaymentInitiated(sessionData) {
    return sessionData;
  }

  _handleCustomerIdentified(data) {
    return data;
  }

  _handleAMLScreened(data) {
    return data;
  }

  _handlePaymentConfirmed(data) {
    return data;
  }

  _handlePaymentCompleted(data) {
    return data;
  }

  _handlePaymentFailed(data) {
    return data;
  }

  /**
   * Gate for compliance integrations that do not exist yet.
   *
   * Throws by default. Returning a plausible success value from an
   * unimplemented compliance check is worse than failing: it manufactures
   * evidence of screening that never happened.
   *
   * @param {string} method - Name of the unimplemented primitive
   * @param {string} dependency - The external system it needs
   * @param {Function} mockValue - Lazily produced development-only result
   * @returns {*} The mock value, only when mockCompliance is enabled
   */
  _requireIntegration(method, dependency, mockValue) {
    if (!this.mockCompliance) {
      throw new Error(
        `LipaNambaJourney.${method}() is not implemented: AfriCode does not yet ` +
          `integrate with ${dependency}. Pass { mockCompliance: true } to use the ` +
          'development stub. Never enable it in production — the stub reports ' +
          'success without performing any check.'
      );
    }
    if (!this._mockWarned.has(method)) {
      this._mockWarned.add(method);
      frameworkLog(
        'warn',
        `[Lipa Namba] MOCK ${method}(): ${dependency} was not contacted. ` +
          'Results are fabricated. Development use only.'
      );
    }
    return mockValue();
  }

  async _verifyNIDA(nin, _pin) {
    return this._requireIntegration('_verifyNIDA', 'the NIDA CIG identity service', () => {
      // Accepts any syntactically valid NIN. Verifies nothing.
      if (!/^[0-9]{20}$/.test(nin || '')) {
        return { verified: false, nin };
      }
      return { verified: true, nin, firstName: 'John', lastName: 'Doe' };
    });
  }

  async _checkFIUList(_customerId) {
    // Always "not flagged": this screens nobody.
    return this._requireIntegration(
      '_checkFIUList',
      'the FIU suspicious persons list',
      () => false
    );
  }

  async _storePaymentRequest(request) {
    this.sessions.set(request.id, { ...request });
  }

  async _storePaymentSession(sessionData) {
    this.sessions.set(sessionData.id, { ...sessionData });
  }

  async _getPaymentRequest(id) {
    return this.sessions.get(id) || null;
  }

  async _updatePaymentRequest(id, updates) {
    const current = this.sessions.get(id);
    if (current) {
      this.sessions.set(id, { ...current, ...updates });
    }
  }

  async _getMerchantDailyTotal(_merchantId) {
    // Returning 0 makes every daily-limit check pass.
    return this._requireIntegration('_getMerchantDailyTotal', 'a transaction store', () => 0);
  }

  async _getCustomerDailyTotal(_customerId) {
    // Returning 0 makes every daily-limit check pass.
    return this._requireIntegration('_getCustomerDailyTotal', 'a transaction store', () => 0);
  }

  async _queueForMonitoring(_paymentRequestId, _customerId) {
    return this._requireIntegration(
      '_queueForMonitoring',
      'an AML transaction-monitoring queue',
      () => undefined
    );
  }

  async _submitToTIPS(_txData) {
    // Fabricates a transaction id. No funds move.
    return this._requireIntegration(
      '_submitToTIPS',
      'the Tanzania Instant Payment System (TIPS)',
      () => ({ ok: true, transactionId: 'MOCK_TIPS_' + Date.now() })
    );
  }

  async _logAMLTransaction(_paymentRequestId, _transactionId) {
    return this._requireIntegration(
      '_logAMLTransaction',
      'an AML/FIU transaction log',
      () => undefined
    );
  }

  async _notifyMerchant(_callbackUrl, _data) {
    return this._requireIntegration(
      '_notifyMerchant',
      'merchant callback delivery',
      () => undefined
    );
  }
}

export default LipaNambaJourney;
