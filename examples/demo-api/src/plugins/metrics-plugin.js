/**
 * Demo API — Metrics Plugin
 * Proves: onRequest + onResponse hooks for request timing and observability.
 */
export const MetricsManifest = {
    name: 'africode-metrics',
    version: '1.0.0',
    compatibleWith: '^2.5.0',
};

export const MetricsHooks = {
    onRequest: async ({ req, meta }) => {
        meta.requestStart = performance.now();
        meta.requestMethod = req?.method || 'UNKNOWN';
        meta.requestUrl = req?.url || 'UNKNOWN';
    },

    onResponse: async ({ _req, meta }) => {
        const latency = (performance.now() - (meta.requestStart || 0)).toFixed(2);
        console.log(`[Metrics] ${meta.requestMethod} ${meta.requestUrl} → ${latency}ms`);
    },
};
