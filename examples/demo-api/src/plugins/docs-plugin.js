/**
 * Demo API — Docs Plugin
 * Proves: onRouteRegister hook to add a plugin-defined /docs route.
 */
export const DocsManifest = {
    name: 'africode-docs',
    version: '1.0.0',
    compatibleWith: '^2.5.0',
};

export const DocsHooks = {
    onRouteRegister: async ({ addRoute }) => {
        if (typeof addRoute === 'function') {
            addRoute('/docs', () => {
                return new Response(JSON.stringify({
                    title: 'AfriCode Service Registry API',
                    version: '1.0.0',
                    endpoints: [
                        { method: 'POST',  path: '/auth/register', description: 'Register a new user' },
                        { method: 'POST',  path: '/auth/login',    description: 'Authenticate and receive session' },
                        { method: 'GET',   path: '/users',         description: 'List all users' },
                        { method: 'GET',   path: '/users/:id',     description: 'Get user by ID' },
                        { method: 'POST',  path: '/projects',      description: 'Create a new project' },
                        { method: 'GET',   path: '/projects',      description: 'List all projects' },
                        { method: 'GET',   path: '/audit/logs',    description: 'View audit trail' },
                        { method: 'GET',   path: '/health',        description: 'Health check' },
                        { method: 'GET',   path: '/docs',          description: 'This endpoint (plugin-added)' },
                    ],
                    plugins: {
                        note: 'This /docs route was dynamically registered by the africode-docs plugin via onRouteRegister hook.',
                    },
                }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                });
            });
        }
    },
};
