#!/usr/bin/env bun
/**
 * AfriCode v5.0.0 Core Features Test
 * Testing Bun runtime, A2UI protocol, and compliance without DOM dependencies
 */

import { createReactiveState } from './core/state.js';
import { initA2UI } from './core/a2ui.js';
import { AMLComplianceEngine } from './core/compliance.js';
import { PerformanceMonitor } from './core/bun-runtime.js';

console.log('🚀 Testing AfriCode v5.0.0 Core Features...\n');

// Test 1: Reactive State
console.log('1. Testing Reactive State...');
const state = createReactiveState({ counter: 0, message: 'Hello v5.0.0' });
console.log('   ✓ Reactive state created:', state);

// Test 2: A2UI Protocol
console.log('2. Testing A2UI Protocol...');
const a2ui = initA2UI();

const testMessage = {
    id: 'test-component',
    type: 'card',
    props: {
        title: 'Test Card',
        content: 'This is a test A2UI component'
    }
};

// Test message processing (would normally render to DOM)
await a2ui.protocol.processMessage(testMessage);
console.log('   ✓ A2UI message processed');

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

// Test 4: Performance Monitor
console.log('4. Testing Performance Monitor...');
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