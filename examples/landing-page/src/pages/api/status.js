/**
 * GET /api/status — service status for the Njia landing page.
 *
 * Present so the demo is a full-stack app rather than a static page: the same
 * file-based router that serves index.js serves this route. The numbers are
 * illustrative for a fictional company.
 */

const RAILS = [
  { rail: 'M-Pesa', market: 'TZ', state: 'operational', medianMs: 1840 },
  { rail: 'Tigo Pesa', market: 'TZ', state: 'operational', medianMs: 2110 },
  { rail: 'Airtel Money', market: 'TZ', state: 'degraded', medianMs: 4320 },
  { rail: 'TIPS', market: 'TZ', state: 'operational', medianMs: 980 },
  { rail: 'M-Pesa', market: 'KE', state: 'operational', medianMs: 1520 },
];

export function GET() {
  const degraded = RAILS.filter((r) => r.state !== 'operational');

  return new Response(
    JSON.stringify(
      {
        service: 'njia-routing',
        status: degraded.length === 0 ? 'all_operational' : 'partial_degradation',
        checkedAt: new Date().toISOString(),
        rails: RAILS,
        note: 'Illustrative data for a demo of the AfriCode framework. Njia is not a real company.',
      },
      null,
      2
    ),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
