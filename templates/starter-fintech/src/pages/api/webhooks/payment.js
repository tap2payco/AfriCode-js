function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function getSignature(request) {
  return request.headers.get('x-africode-signature') || request.headers.get('x-webhook-signature');
}

export async function POST(request) {
  const signature = getSignature(request);
  const expected = process.env.WEBHOOK_SIGNING_SECRET || 'whsec_mock_africode_fintech';

  if (signature !== expected) {
    return json({
      ok: false,
      code: 'INVALID_SIGNATURE',
      error: 'Webhook signature could not be verified.'
    }, 401);
  }

  const event = await request.json().catch(() => ({}));

  return json({
    ok: true,
    received: true,
    eventType: event.type || 'payment.sandbox',
    transactionId: event.transactionId || null
  });
}
