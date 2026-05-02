/**
 * Compliance Middleware
 * Validates transactions against AML/FIU screening and limits
 */

/**
 * Validate transaction compliance
 * Returns { ok, reason }
 */
export async function validateCompliance(nin, amount) {
    // Step 1: Check FIU suspicious persons list
    const isSuspicious = await checkFIUList(nin);
    if (isSuspicious) {
        return { ok: false, reason: 'PARTY_FLAGGED' };
    }

    // Step 2: Check daily transaction limit (50M TZS)
    const dailyTotal = await getDailyTransactionTotal(nin);
    if (dailyTotal + amount > 50_000_000) {
        return { ok: false, reason: 'EXCEEDS_DAILY_LIMIT' };
    }

    // Step 3: Check transaction amount bounds
    if (amount < 100) {
        return { ok: false, reason: 'AMOUNT_TOO_SMALL' };
    }
    if (amount > 25_000_000) {
        return { ok: false, reason: 'AMOUNT_TOO_LARGE' };
    }

    return { ok: true };
}

/**
 * Query FIU's suspicious persons database
 */
async function checkFIUList(nin) {
    try {
        // In production, call FIU API
        // const response = await fetch('https://api.fiu.go.tz/screening', {
        //   method: 'POST',
        //   body: JSON.stringify({ nin })
        // });
        // const data = await response.json();
        // return data.isFlagged;

        // For now, always return false (not flagged)
        return false;
    } catch (error) {
        console.error('[FIU] Error checking list:', error);
        // Fail open: if we can't check, assume not flagged
        return false;
    }
}

/**
 * Get daily transaction total for a party
 */
async function getDailyTransactionTotal(nin) {
    try {
        // Query database for today's transactions
        // SELECT SUM(amount) FROM transactions WHERE nin = ? AND DATE(created_at) = TODAY
        
        // For demo purposes, return 0
        return 0;
    } catch (error) {
        console.error('[DB] Error calculating daily total:', error);
        return 0;
    }
}
