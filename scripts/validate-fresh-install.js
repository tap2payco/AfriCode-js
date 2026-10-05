#!/usr/bin/env bun
/**
 * Fresh Install Validation Script
 * Validates: create-africode scaffold, project structure, and setup
 * 
 * Run with: bun scripts/validate-fresh-install.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRAMEWORK_ROOT = path.join(__dirname, '..');
const TEST_PROJECT_DIR = path.join(__dirname, '../..', 'test-fresh-install-validate');

console.log('\n🧪 Fresh Install Validation Script\n');

// Cleanup helper
function cleanup() {
    if (fs.existsSync(TEST_PROJECT_DIR)) {
        fs.rmSync(TEST_PROJECT_DIR, { recursive: true, force: true });
    }
}

// Setup
console.log('Setting up test project...\n');
cleanup();

try {
    execSync(`bun "${path.join(FRAMEWORK_ROOT, 'bin/create-africode.js')}" test-fresh-install-validate`, {
        cwd: path.dirname(TEST_PROJECT_DIR),
        stdio: 'ignore',
        shell: process.platform === 'win32' ? 'powershell.exe' : undefined
    });
    console.log('✓ Test project created\n');
} catch (error) {
    console.error('✗ Failed to create test project:', error.message);
    process.exit(1);
}

// Validation tests
let passCount = 0;
let failCount = 0;

function test(description, fn) {
    try {
        fn();
        console.log(`✓ ${description}`);
        passCount++;
    } catch (error) {
        console.log(`✗ ${description}`);
        console.log(`  Error: ${error.message}`);
        failCount++;
    }
}

console.log('📋 Project Structure Tests:\n');

test('Project directory exists', () => {
    if (!fs.existsSync(TEST_PROJECT_DIR)) {throw new Error('Directory not found');}
});

test('pages/ directory exists', () => {
    const dir = path.join(TEST_PROJECT_DIR, 'pages');
    if (!fs.existsSync(dir)) {throw new Error('pages/ not found');}
});

test('styles/ directory exists', () => {
    const dir = path.join(TEST_PROJECT_DIR, 'styles');
    if (!fs.existsSync(dir)) {throw new Error('styles/ not found');}
});

test('bin/ directory exists', () => {
    const dir = path.join(TEST_PROJECT_DIR, 'bin');
    if (!fs.existsSync(dir)) {throw new Error('bin/ not found');}
});

test('CLI entry point copied', () => {
    const file = path.join(TEST_PROJECT_DIR, 'bin', 'africode.js');
    if (!fs.existsSync(file)) {throw new Error('bin/africode.js not found');}
});

console.log('\n📄 Project Files Tests:\n');

test('package.json created', () => {
    const file = path.join(TEST_PROJECT_DIR, 'package.json');
    if (!fs.existsSync(file)) {throw new Error('package.json not found');}
});

test('index.js auto-generated', () => {
    const file = path.join(TEST_PROJECT_DIR, 'index.js');
    if (!fs.existsSync(file)) {throw new Error('index.js not found');}
});

test('.gitignore created', () => {
    const file = path.join(TEST_PROJECT_DIR, '.gitignore');
    if (!fs.existsSync(file)) {throw new Error('.gitignore not found');}
});

console.log('\n⚙️  Package Configuration Tests:\n');

test('Project name set correctly', () => {
    const file = path.join(TEST_PROJECT_DIR, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(file, 'utf-8'));
    if (pkg.name !== 'test-fresh-install-validate') {throw new Error(`Expected "test-fresh-install-validate", got "${pkg.name}"`);}
});

test('africode in dependencies', () => {
    const file = path.join(TEST_PROJECT_DIR, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(file, 'utf-8'));
    if (!pkg.dependencies?.africode) {throw new Error('africode not in dependencies');}
});

test('dev script exists', () => {
    const file = path.join(TEST_PROJECT_DIR, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(file, 'utf-8'));
    if (!pkg.scripts?.dev) {throw new Error('dev script not found');}
});

test('build script exists', () => {
    const file = path.join(TEST_PROJECT_DIR, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(file, 'utf-8'));
    if (!pkg.scripts?.build) {throw new Error('build script not found');}
});

test('Marked as private', () => {
    const file = path.join(TEST_PROJECT_DIR, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(file, 'utf-8'));
    if (pkg.private !== true) {throw new Error(`Expected private=true, got ${pkg.private}`);}
});

test('Uses ES modules', () => {
    const file = path.join(TEST_PROJECT_DIR, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(file, 'utf-8'));
    if (pkg.type !== 'module') {throw new Error(`Expected type="module", got "${pkg.type}"`);}
});

console.log('\n📝 Index.js Entry Point Tests:\n');

test('index.js contains JSDoc', () => {
    const file = path.join(TEST_PROJECT_DIR, 'index.js');
    const content = fs.readFileSync(file, 'utf-8');
    if (!content.includes('/**')) {throw new Error('JSDoc comments not found');}
});

test('index.js has export default', () => {
    const file = path.join(TEST_PROJECT_DIR, 'index.js');
    const content = fs.readFileSync(file, 'utf-8');
    if (!content.includes('export default')) {throw new Error('export default not found');}
});

test('index.js references Layout', () => {
    const file = path.join(TEST_PROJECT_DIR, 'index.js');
    const content = fs.readFileSync(file, 'utf-8');
    if (!content.includes('Layout')) {throw new Error('Layout reference not found');}
});

test('index.js imports from core', () => {
    const file = path.join(TEST_PROJECT_DIR, 'index.js');
    const content = fs.readFileSync(file, 'utf-8');
    // Check for Layout or html imports which come from core
    if (!content.includes('Layout') && !content.includes('html')) {
        throw new Error('No Layout or html imports found from core');
    }
});

console.log('\n📄 Pages Directory Tests:\n');

test('Index page exists', () => {
    const file = path.join(TEST_PROJECT_DIR, 'pages', 'index.js');
    if (!fs.existsSync(file)) {throw new Error('pages/index.js not found');}
});

// Summary
console.log('\n' + '═'.repeat(50));
console.log(`\n📊 Results: ${passCount} passed, ${failCount} failed\n`);

if (failCount === 0) {
    console.log('✅ Fresh Install Validation Complete!\n');
    console.log('New projects will have:');
    console.log('  • pages/ - Route handlers');
    console.log('  • styles/ - Global CSS');
    console.log('  • bin/ - CLI utilities');
    console.log('  • package.json - Project config');
    console.log('  • index.js - Auto-generated entry point\n');
    console.log('Framework dependencies (via africode package):');
    console.log('  • core/ - HTML, routing, state, HMR');
    console.log('  • components/ - 33 UI components');
    console.log('  • patterns/ - African design patterns\n');
} else {
    console.log('❌ Some tests failed. See details above.\n');
}

// Cleanup
console.log('🧹 Cleaning up test project...\n');
cleanup();

process.exit(failCount === 0 ? 0 : 1);
