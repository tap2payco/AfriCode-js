/**
 * Demo Dashboard — Reactive State Store
 * Lightweight proxy-based state management for the dashboard.
 */
const listeners = new Set();

const state = new Proxy({
    currentPage: 'dashboard',
    user: null,
    isAuthenticated: false,
    stats: {
        totalUsers: 142,
        activeProjects: 38,
        requestsToday: 2847,
        pluginsLoaded: 4,
    },
    recentActivity: [
        { id: 1, user: 'kwame', action: 'Created project', resource: 'africode-auth', time: '2m ago' },
        { id: 2, user: 'amina', action: 'Deployed service', resource: 'payment-api', time: '15m ago' },
        { id: 3, user: 'tendai', action: 'Registered plugin', resource: 'africode-metrics', time: '1h ago' },
        { id: 4, user: 'fatou', action: 'Updated config', resource: 'rate-limiter', time: '3h ago' },
        { id: 5, user: 'chidi', action: 'Fixed bug', resource: 'csrf-middleware', time: '5h ago' },
    ],
    plugins: [
        { name: 'africode-metrics', version: '1.0.0', status: 'active', hooks: ['onRequest', 'onResponse'] },
        { name: 'africode-docs', version: '1.0.0', status: 'active', hooks: ['onRouteRegister'] },
        { name: 'africode-analytics', version: '0.9.0', status: 'disabled', hooks: ['onRequest'] },
        { name: 'africode-cache', version: '1.2.0', status: 'error', hooks: ['onRequest', 'onResponse'], error: 'Timeout exceeded 200ms' },
    ],
    users: [
        { id: 'usr_1', name: 'Kwame Mensah', email: 'kwame@example.com', role: 'admin', status: 'active', lastLogin: '10m ago' },
        { id: 'usr_2', name: 'Amina Diop', email: 'amina@example.com', role: 'developer', status: 'active', lastLogin: '1h ago' },
        { id: 'usr_3', name: 'Tendai Mutombo', email: 'tendai@example.com', role: 'viewer', status: 'inactive', lastLogin: '2d ago' },
        { id: 'usr_4', name: 'Fatou Ndiaye', email: 'fatou@example.com', role: 'developer', status: 'active', lastLogin: '5m ago' },
    ],
}, {
    set(target, prop, value) {
        target[prop] = value;
        listeners.forEach(fn => fn(prop, value));
        return true;
    }
});

export function subscribe(arg1, arg2) {
    let fn;
    if (typeof arg1 === 'string' && typeof arg2 === 'function') {
        fn = (prop, val) => { if (prop === arg1) {arg2(val);} };
    } else if (typeof arg1 === 'function') {
        fn = arg1;
    } else {
        return () => {};
    }
    listeners.add(fn);
    return () => listeners.delete(fn);
}

// Attach subscribe directly to the state proxy so components can call state.subscribe()
state.subscribe = subscribe;

export default state;
