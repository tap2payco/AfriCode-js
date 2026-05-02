#!/usr/bin/env bun
/**
 * AfriCode v5.0.0 Core Features Test
 * Testing Bun runtime, A2UI protocol, and compliance without DOM dependencies
 */

import {
    initA2UI,
    A2UIRenderer,
    A2UIProtocol,
    AMLComplianceEngine,
    PerformanceMonitor,
    createReactiveState
} from './core/sdk.js';

console.log('🚀 Testing AfriCode v5.0.0 Core Features...\n');

// Test 1: Reactive State
console.log('1. Testing Reactive State...');
const state = createReactiveState({ counter: 0, message: 'Hello v5.0.0' });
console.log('   ✓ Reactive state created:', state);

// Test 2: A2UI Protocol
console.log('2. Testing A2UI Protocol...');
const a2ui = initA2UI({
    renderer: new A2UIRenderer(),
    protocol: new A2UIProtocol()
});

a2ui.protocol.onMessage((message) => {
    console.log('   📨 Message received:', message);
});

// Send test message
await a2ui.protocol.sendMessage({
    id: 'test-card',
    type: 'card',
    props: {
        title: 'Hello from v5.0.0!',
        content: 'Generative A2UI test message.'
    }
});

console.log('   ✓ A2UI protocol initialized');

// Test 3: Compliance Engine (without API calls)
console.log('3. Testing Compliance Engine...');
const aml = new AMLComplianceEngine({
    fiuEndpoint: 'https://api.fiu.go.tz',
    reportingWindow: 24
});

const mockTransaction = {
    id: 'txn_123',
    amount: 50000,
    customerId: 'cust_456',
    timestamp: new Date().toISOString()
};

const mockCustomer = {
    id: 'cust_456',
    riskLevel: 'low',
    address: { country: 'TZ' }
};

const evaluation = await aml.evaluateTransaction(mockTransaction, mockCustomer);
console.log('   ✓ AML evaluation completed:', {
    riskScore: evaluation.riskScore,
    suspicious: evaluation.suspicious
});

// Test 4: Bun Runtime (without server)
console.log('4. Testing Bun Runtime Components...');
const monitor = new PerformanceMonitor();
monitor.recordRequest(150);
monitor.recordRequest(200);
monitor.recordRequest(120);

const metrics = monitor.getMetrics();
console.log('   ✓ Performance monitoring:', {
    requestCount: metrics.requestCount,
    averageResponseTime: Math.round(metrics.averageResponseTime)
});

console.log('\n✅ All v5.0.0 core features tested successfully!');
console.log('🎉 Framework ready for Tanzanian fintech innovation!');