import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

function scanDirectory(dir, issues = []) {
    try {
        const files = readdirSync(dir);
        for (const file of files) {
            const filePath = join(dir, file);
            if (statSync(filePath).isDirectory()) {
                scanDirectory(filePath, issues);
            } else if (file.endsWith('.js') || file.endsWith('.ts') || file.endsWith('.html')) {
                const content = readFileSync(filePath, 'utf-8');
                
                // Static heuristic checks
                if (content.includes('<img ') && !content.includes('alt=')) {
                    issues.push(`[WARN] ${file}: <img> tag missing 'alt' attribute`);
                }
                if (content.includes('<af-button') && !content.includes('aria-label=') && content.includes('icon=')) {
                    issues.push(`[HINT] ${file}: Icon-only button might need 'aria-label'`);
                }
                if (content.includes('<input ') && !content.includes('id=')) {
                    issues.push(`[HINT] ${file}: Input missing 'id', cannot link to a <label>`);
                }
            }
        }
    } catch(e) {
        // Ignore if dir doesn't exist
    }
    return issues;
}

export async function audit() {
    console.log('\n🔍 AfriCode Static Accessibility Hints');
    console.log('Note: This is a static analysis heuristic, NOT a full WCAG certification tool.\n');
    
    const targets = [join(process.cwd(), 'components'), join(process.cwd(), 'pages')];
    const allIssues = [];
    
    for (const target of targets) {
        scanDirectory(target, allIssues);
    }
    
    if (allIssues.length > 0) {
        console.log('⚠️  Potential Concerns:\n');
        allIssues.forEach(issue => console.log('  ' + issue));
    } else {
        console.log('✨ No obvious static A11y issues detected in UI files.');
    }
    
    console.log('\n💡 Best Practices Check:');
    console.log(' - Are all interactive elements reachable by the <Tab> key?');
    console.log(' - Do visual icons have an invisible aria-label text?');
    console.log(' - Are you using role="dialog" and aria-modal="true" for popups?\n');
    
    console.log('For comprehensive testing, we recommend:');
    console.log(' 1. Axe DevTools browser extension');
    console.log(' 2. Screen reader manual testing (VoiceOver/TalkBack)');
}
