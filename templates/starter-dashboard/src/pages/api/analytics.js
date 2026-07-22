function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export function GET() {
  return json({
    ok: true,
    source: process.env.ANALYTICS_SOURCE || 'mock',
    refreshedAt: new Date().toISOString(),
    metrics: [
      { id: 'revenue', label: 'Revenue', value: 48250, unit: 'USD', change: 12.4 },
      { id: 'users', label: 'Active users', value: 18420, unit: 'count', change: 8.1 },
      { id: 'conversion', label: 'Conversion', value: 6.8, unit: 'percent', change: -1.2 }
    ],
    activity: [
      { id: 'act_001', title: 'New enterprise account', status: 'review', timestamp: '2026-07-07T08:30:00.000Z' },
      { id: 'act_002', title: 'Revenue report exported', status: 'complete', timestamp: '2026-07-07T09:20:00.000Z' },
      { id: 'act_003', title: 'Usage threshold reached', status: 'attention', timestamp: '2026-07-07T10:05:00.000Z' }
    ]
  });
}
