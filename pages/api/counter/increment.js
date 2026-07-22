/**
 * Counter Increment API Endpoint
 * URL: /api/counter/increment
 * Method: POST
 */

export async function POST(context) {
    const { sessionId, actions, sessionStore } = context;

    // Validate session
    if (!sessionId) {
        return new Response(JSON.stringify({ error: 'No session found' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        // Execute action
        const result = await actions.incrementCounter(sessionId);

        // Get updated state
        const state = sessionStore.get(sessionId);

        return new Response(JSON.stringify({
            success: true,
            counter: state.counter.value,
            message: 'Counter incremented'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({
            error: 'Failed to increment counter',
            details: error.message
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}