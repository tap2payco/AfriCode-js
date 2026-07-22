function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export function GET() {
  return json({
    ok: true,
    wallet: {
      id: 'wal_demo_tzs',
      currency: 'TZS',
      availableBalance: 1250000,
      ledgerBalance: 1285000,
      dailyLimit: Number(process.env.AML_DAILY_LIMIT_TZS || 50000000)
    },
    transactions: [
      {
        id: 'txn_001',
        type: 'credit',
        amount: 500000,
        currency: 'TZS',
        status: 'settled',
        counterparty: 'Merchant payout',
        createdAt: '2026-07-07T08:00:00.000Z'
      },
      {
        id: 'txn_002',
        type: 'debit',
        amount: 35000,
        currency: 'TZS',
        status: 'screened',
        counterparty: 'Utility payment',
        createdAt: '2026-07-07T09:15:00.000Z'
      }
    ]
  });
}
