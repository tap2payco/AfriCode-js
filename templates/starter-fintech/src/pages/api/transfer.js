function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function normalizeAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function validateTransfer(body) {
  const amount = normalizeAmount(body.amount);

  if (!body.recipient || typeof body.recipient !== 'string') {
    return { ok: false, code: 'RECIPIENT_REQUIRED', error: 'Recipient is required.' };
  }

  if (amount <= 0) {
    return { ok: false, code: 'AMOUNT_REQUIRED', error: 'Transfer amount must be greater than zero.' };
  }

  return { ok: true, amount };
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const validation = validateTransfer(body);

  if (!validation.ok) {
    return json(validation, 400);
  }

  const dailyLimit = Number(process.env.AML_DAILY_LIMIT_TZS || 50000000);

  if (validation.amount > dailyLimit) {
    return json({
      ok: false,
      code: 'AML_LIMIT_EXCEEDED',
      error: 'Transfer requires enhanced review before processing.',
      compliance: {
        checked: true,
        dailyLimit,
        decision: 'blocked'
      }
    }, 403);
  }

  return json({
    ok: true,
    transfer: {
      id: `trf_${Date.now()}`,
      recipient: body.recipient,
      amount: validation.amount,
      currency: body.currency || 'TZS',
      status: 'pending_settlement'
    },
    compliance: {
      checked: true,
      decision: 'approved',
      provider: process.env.PAYMENT_PROVIDER || 'sandbox'
    }
  }, 202);
}
