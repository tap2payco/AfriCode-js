#!/usr/bin/env bun
/**
 * AfriCode v5.0.0 Demo
 * Showcasing Bun-native runtime, A2UI protocol, and fintech compliance
 */

import { initBunRuntime } from './core/bun-runtime.js';
import { initA2UI, A2UIRenderer, A2UIProtocol } from './core/a2ui.js';
import { NIDAClient, TIPSClient, AMLComplianceEngine, ComplianceMiddleware } from './core/compliance.js';
import { html } from './core/html.js';
import { createReactiveState } from './core/state.js';

// Initialize Bun-native runtime
console.log('🚀 Initializing AfriCode v5.0.0...');

const runtime = initBunRuntime({
    server: { port: 3000 },
    // database: { path: './demo.db' },
    // hotReload: { watchPaths: ['./demo.js'] }
});

// Initialize A2UI protocol for generative AI interfaces
const a2ui = initA2UI({
    renderer: new A2UIRenderer(),
    protocol: new A2UIProtocol()
});

// Initialize fintech compliance
const compliance = new ComplianceMiddleware({
    nida: {
        baseUrl: 'https://api.nida.go.tz',
        apiKey: process.env.NIDA_API_KEY
    },
    tips: {
        baseUrl: 'https://api.tips.go.tz',
        apiKey: process.env.TIPS_API_KEY,
        clientId: process.env.TIPS_CLIENT_ID,
        privateKey: process.env.TIPS_PRIVATE_KEY
    },
    aml: {
        fiuEndpoint: 'https://api.fiu.go.tz',
        reportingWindow: 24
    }
});

// Demo reactive state
const state = createReactiveState({
    user: null,
    transactions: [],
    kycStatus: 'pending'
});

// Demo A2UI message handling
a2ui.protocol.onMessage(async (message) => {
    console.log('📨 A2UI Message:', message);

    switch (message.type) {
        case 'kyc_verification':
            await handleKYCVerification(message.data);
            break;
        case 'payment_request':
            await handlePaymentRequest(message.data);
            break;
        case 'compliance_check':
            await handleComplianceCheck(message.data);
            break;
    }
});

// KYC verification handler
async function handleKYCVerification(data) {
    try {
        const verification = await compliance.nida.verifyNIN(data.nin);
        state.kycStatus = verification.verified ? 'verified' : 'failed';

        a2ui.renderer.render(html`
            <div class="kyc-result">
                <h3>KYC Verification Result</h3>
                <p>Status: ${state.kycStatus}</p>
                <p>Confidence: ${verification.confidence}</p>
            </div>
        `);
    } catch (error) {
        console.error('KYC verification failed:', error);
        state.kycStatus = 'error';
    }
}

// Payment request handler
async function handlePaymentRequest(data) {
    try {
        // Evaluate transaction for AML compliance
        const evaluation = await compliance.aml.evaluateTransaction(data, {
            id: data.customerId,
            riskLevel: 'low'
        });

        if (evaluation.suspicious) {
            console.warn('🚨 Suspicious transaction detected!');
            return;
        }

        // Process payment via TIPS
        const payment = await compliance.tips.processP2P({
            fromAccount: data.fromAccount,
            toAccount: data.toAccount,
            amount: data.amount,
            currency: 'TZS',
            description: data.description
        });

        state.transactions.push({
            id: payment.transactionId,
            status: payment.status,
            amount: data.amount,
            timestamp: new Date().toISOString()
        });

        a2ui.renderer.render(html`
            <div class="payment-result">
                <h3>Payment Processed</h3>
                <p>Transaction ID: ${payment.transactionId}</p>
                <p>Status: ${payment.status}</p>
                <p>Amount: TZS ${data.amount.toLocaleString()}</p>
            </div>
        `);
    } catch (error) {
        console.error('Payment processing failed:', error);
    }
}

// Compliance check handler
async function handleComplianceCheck(data) {
    const report = {
        transactionId: data.transactionId,
        customerId: data.customerId,
        activityType: 'manual_review',
        description: 'Manual compliance review requested',
        riskScore: 0.8,
        flags: ['manual_review'],
        evidence: []
    };

    try {
        await compliance.aml.submitSAR(report);
        console.log('✅ SAR submitted to FIU');
    } catch (error) {
        console.error('SAR submission failed:', error);
    }
}

// Set up server routes
runtime.server.route('GET', '/', async () => {
    return new Response(html`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>AfriCode v5.0.0 Demo</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    margin: 0;
                    padding: 20px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    min-height: 100vh;
                }
                .container {
                    max-width: 800px;
                    margin: 0 auto;
                    background: rgba(255, 255, 255, 0.1);
                    padding: 30px;
                    border-radius: 10px;
                    backdrop-filter: blur(10px);
                }
                .status {
                    display: inline-block;
                    padding: 5px 15px;
                    border-radius: 20px;
                    font-size: 0.9em;
                    margin: 5px;
                }
                .verified { background: #4CAF50; }
                .pending { background: #FF9800; }
                .error { background: #F44336; }
                .metric {
                    display: inline-block;
                    margin: 10px;
                    padding: 15px;
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 8px;
                    text-align: center;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🚀 AfriCode v5.0.0 Demo</h1>
                <p>Bun-native framework with generative AI, fintech compliance, and real-time performance</p>

                <div class="metric">
                    <strong>KYC Status</strong><br>
                    <span class="status ${state.kycStatus}">${state.kycStatus.toUpperCase()}</span>
                </div>

                <div class="metric">
                    <strong>Transactions</strong><br>
                    <span>${state.transactions.length}</span>
                </div>

                <div class="metric">
                    <strong>Performance</strong><br>
                    <span>${runtime.monitor.getMetrics().averageResponseTime.toFixed(2)}ms avg</span>
                </div>

                <div id="a2ui-container">
                    <!-- A2UI content will be rendered here -->
                </div>

                <script>
                    // Connect to hot reload WebSocket
                    const ws = new WebSocket('ws://localhost:3000');
                    ws.onmessage = (event) => {
                        const data = JSON.parse(event.data);
                        if (data.type === 'hot-reload') {
                            console.log('🔄 Hot reload:', data.moduleId);
                            location.reload();
                        }
                    };
                </script>
            </div>
        </body>
        </html>
    `, {
        headers: { 'Content-Type': 'text/html' }
    });
});

// Add compliance middleware
runtime.server.use(compliance.kycMiddleware());
runtime.server.use(compliance.transactionMiddleware());

// Start the server
runtime.server.start();

// Demo A2UI interaction
setTimeout(async () => {
    console.log('🤖 Sending demo A2UI message...');

    await a2ui.protocol.sendMessage({
        type: 'kyc_verification',
        data: {
            nin: '12345678901234567890' // Demo NIN
        }
    });

    // Exit after demo
    setTimeout(() => {
        console.log('✨ Demo completed successfully!');
        process.exit(0);
    }, 2000);
}, 2000);