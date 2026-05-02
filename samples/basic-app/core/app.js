/**
 * Basic App Initialization
 * File-based routing with Bun.serve()
 */

import { initBunRuntime } from 'africode/core/bun-runtime.js';

console.log('🚀 Starting AfriCode Basic App...');

// Initialize Bun runtime with automatic routing
const runtime = initBunRuntime({
    server: { 
        port: process.env.PORT || 3000,
        hotReload: process.env.NODE_ENV === 'development'
    }
});

console.log(`✅ Server running on http://localhost:${runtime.port}`);
