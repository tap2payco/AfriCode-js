/**
 * Demo API — Global Error Handler Middleware
 * Catches AfriCodeError subtypes and formats consistent JSON responses.
 */
export function handleError(error) {
    // If the error knows how to serialize itself (AfriCodeError family)
    if (typeof error.toJSON === 'function' && typeof error.statusCode === 'number') {
        return new Response(JSON.stringify(error.toJSON()), {
            status: error.statusCode,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    // Zod validation errors
    if (error.name === 'ZodError') {
        return new Response(JSON.stringify({
            error: {
                code: 'VALIDATION_FAILED',
                message: 'Request validation failed',
                issues: error.issues.map(i => ({
                    field: i.path.join('.'),
                    message: i.message,
                })),
            },
        }), {
            status: 422,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    // Unexpected errors — never leak internals
    console.error('[Demo API] Unexpected error:', error);
    return new Response(JSON.stringify({
        error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
    }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
    });
}
