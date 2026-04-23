import { spawnSync } from 'child_process';
import { resolve } from 'path';

export async function test() {
    console.log('\n🌍 AfriCode Testing Suite');
    console.log('Running Bun test runner with happy-dom environment...\n');

    // Parse incoming CLI arguments to allow 'africode test --watch'
    const userArgs = process.argv.slice(3); // slice out node, africode.js, test
    
    // We execute 'bun test', but since AfriCode components rely on DOM,
    // we ensure the user has --preload if it exists, or suggest it.
    // In a user project context, the test script in package.json will run it.
    
    // We just wrap the user's `bun test` context.
    const args = ['test', ...userArgs];

    try {
        const result = spawnSync('bun', args, {
            stdio: 'inherit',
            cwd: process.cwd(),
            shell: true
        });
        
        if (result.status === 0) {
            console.log('\n✅ All tests passed.');
        } else {
            console.error('\n❌ Tests failed.');
            process.exit(1);
        }
    } catch (err) {
        console.error('Failed to start test suite:', err);
    }
}
