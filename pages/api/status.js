/**
 * Status Check Endpoint
 * URL: /api/status
 */

export function GET(req) {
    return new Response(JSON.stringify({
        status: 'online',
        system: 'AfriCode Full-Stack',
        time: new Date().toISOString()
    }), {
        headers: { 'Content-Type': 'application/json' }
    });
}
