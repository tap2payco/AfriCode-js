/**
 * Merchant Service
 * Manages merchant data, limits, and authorization
 */

const merchants = {
    'MERCHANT_001': {
        id: 'MERCHANT_001',
        name: 'Demo Merchant',
        dailyLimit: 100_000_000, // 100M TZS
        transactionLimit: 25_000_000, // 25M TZS per tx
        category: 'RETAIL',
        status: 'ACTIVE'
    }
};

export async function getMerchantData(merchantId) {
    return merchants[merchantId] || null;
}

export async function validateMerchantLimits(merchantId, amount) {
    const merchant = await getMerchantData(merchantId);
    if (!merchant) {return { ok: false, error: 'MERCHANT_NOT_FOUND' };}
    
    if (amount > merchant.transactionLimit) {
        return { ok: false, error: 'EXCEEDS_MERCHANT_LIMIT' };
    }
    
    return { ok: true };
}
