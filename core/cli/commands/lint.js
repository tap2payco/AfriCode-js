import { spawnSync } from 'child_process';

export async function lint() {
    console.log('\n🌍 AfriCode Code Quality Pipeline');
    console.log('Running ESLint analysis...\n');
    
    try {
        const result = spawnSync('bunx', ['eslint', '.', '--ext', '.js,.jsx,.ts,.tsx'], {
            stdio: 'inherit',
            cwd: process.cwd(),
            shell: true
        });
        
        if (result.status === 0) {
            console.log('\n✅ Code quality checks passed.');
        } else {
            console.error('\n❌ Code quality checks failed. Please review the errors above.');
            process.exit(1);
        }
    } catch (err) {
        console.error('Failed to start ESLint:', err);
    }
}
