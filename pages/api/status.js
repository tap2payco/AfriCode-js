/**
 * Status Check Endpoint
 * URL: /api/status
 */

export function GET(_req) {
    return new Response(JSON.stringify({
        status: 'online',
        system: 'AfriCode Full-Stack',
        time: new Date().toISOString()
    }), {
        headers: { 'Content-Type': 'application/json' }
    });
}
