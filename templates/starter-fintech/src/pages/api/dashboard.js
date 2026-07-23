function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export function GET() {
  return json({
    ok: true,
    dashboard: {
      status: 'sandbox',
      currency: 'TZS',
      availableBalance: 1250000,
      pendingTransfers: 1,
      compliance: 'guarded'
    }
  });
}
