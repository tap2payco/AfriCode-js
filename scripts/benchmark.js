import { statSync } from 'fs';
import { resolve } from 'path';
import { execSync } from 'child_process';
import { gzipSync } from 'bun';

// Threshold: 50 KB
const MAX_GZIP_SIZE_KB = 50;

async function runBenchmark() {
    console.log('🌍 AfriCode Performance Benchmarks\n');
    
    console.log('1. Rebuilding Production Framework...');
    execSync('bun run build', { stdio: 'inherit' });
    
    console.log('\n2. Analyzing Bundle Size...');
    const sdkPath = resolve(process.cwd(), 'dist', 'africode.js');
    
    let rawSize = 0;
    try {
        const stats = statSync(sdkPath);
        rawSize = stats.size;
    } catch(e) {
        console.error('❌ Failed to find dist/africode.js. Did the build fail?');
        process.exit(1);
    }
    
    // Use Bun's native gzipSync
    const fileContent = await Bun.file(sdkPath).arrayBuffer();
    const gzipped = gzipSync(fileContent);
    const gzippedSizeKb = parseFloat((gzipped.length / 1024).toFixed(2));
    const rawSizeKb = parseFloat((rawSize / 1024).toFixed(2));

    console.log(`\n📊 Bundle Size Metrics`);
    console.log(`-----------------------------------`);
    console.log(`Raw JS Size:        ${rawSizeKb} KB`);
    console.log(`Gzipped Size:       ${gzippedSizeKb} KB`);
    console.log(`Budget Limit:       ${MAX_GZIP_SIZE_KB} KB`);
    console.log(`-----------------------------------`);
    
    if (gzippedSizeKb > MAX_GZIP_SIZE_KB) {
        console.error(`\n❌ PERFORMANCE FAILURE: Gzipped bundle is ${gzippedSizeKb}KB, which violates the strict ${MAX_GZIP_SIZE_KB}KB budget limit.`);
        process.exit(1); // Fail for CI/CD checks
    } else {
        console.log(`\n✅ PERFORMANCE PASS: Bundle is well under the 50KB limit!`);
    }
}

runBenchmark().catch(console.error);
