/**
 * Demo API — Application Configuration
 * Central config object consumed by the server and plugin pipeline.
 */
import { env } from './env.js';

export const appConfig = {
    name: 'AfriCode Service Registry',
    version: '1.0.0',
    port: env.PORT,
    environment: env.NODE_ENV,
    db: {
        path: env.DB_PATH,
    },
    rateLimit: {
        windowMs: env.RATE_LIMIT_WINDOW_MS,
        maxRequests: env.RATE_LIMIT_MAX,
        excludePaths: ['/health', '/docs'],
    },
    csrf: {
        excludePaths: ['/auth/login', '/auth/register', '/health', '/docs'],
    },
    auth: {
        sessionExpiryHours: env.SESSION_EXPIRY_HOURS,
    },
    plugins: {
        mode: 'safe', // safe | strict
    },
};
