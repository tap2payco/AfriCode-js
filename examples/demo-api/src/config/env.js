/**
 * Demo API — Environment Configuration
 * Centralized environment variable access with safe defaults.
 */
export const env = {
    PORT: parseInt(process.env.PORT || '3000', 10),
    NODE_ENV: process.env.NODE_ENV || 'development',
    DB_PATH: process.env.DB_PATH || './demo-api.db',
    SESSION_EXPIRY_HOURS: parseInt(process.env.SESSION_EXPIRY_HOURS || '168', 10), // 7 days
    RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '60', 10),
};
