#!/usr/bin/env bun
/**
 * create-africode
 *
 * Scaffolds a new AfriCode project by copying the live framework files.
 * usage: bunx --package @africode/core create-africode my-app
 *
 * @module bin/create-africode
 */
import '../core/cli/require-bun.js';

import { mkdir, writeFile, cp, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRAMEWORK_ROOT = path.resolve(__dirname, '..');

const colors = {
  green: '\x1b[32m',
  gold: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
};

const GITIGNORE = `node_modules
.DS_Store
dist
.env

# Local databases
data/
*.db
*.db-shm
*.db-wal
*.sqlite
*.sqlite-shm
*.sqlite-wal
`;

async function resolveTemplateName(args) {
  const templateIdx = args.indexOf('--template');
  if (templateIdx > -1) {
    return args[templateIdx + 1] || 'starter';
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY || process.env.CI) {
    return 'starter';
  }

  const options = [
    { value: 'starter', label: 'starter', description: 'General-purpose starter' },
    {
      value: 'starter-fintech',
      label: 'fintech',
      description: 'Payments, wallets, and compliance',
    },
    { value: 'starter-website', label: 'website', description: 'Marketing and content sites' },
    { value: 'starter-dashboard', label: 'dashboard', description: 'Admin panels and analytics' },
    { value: 'starter-tailwind', label: 'tailwind', description: 'Tailwind-enabled starter' },
    { value: 'starter-react', label: 'react', description: 'React-style starter' },
    { value: 'starter-3d', label: '3d', description: '3D and immersive starter' },
  ];

  console.log('\nChoose a starter template:');
  options.forEach((option, index) => {
    console.log(`  ${index + 1}. ${option.label} - ${option.description}`);
  });

  process.stdout.write('Enter a number [1-7] (default: 1): ');

  const answer = await new Promise((resolve) => {
    process.stdin.setEncoding('utf8');
    process.stdin.once('data', (data) => resolve(data.toString().trim()));
  });

  const selection = Number(answer);
  return options[selection - 1]?.value || 'starter';
}

export async function createProject(targetName) {
  const projectName = targetName || 'africode-app';

  console.log(`
${colors.gold}╔═══════════════════════════════════════╗
║   ${colors.green}Creating AfriCode Project${colors.gold}            ║
╚═══════════════════════════════════════╝${colors.reset}
`);

  const projectDir = path.join(process.cwd(), projectName);

  if (existsSync(projectDir)) {
    console.log(`${colors.red}✗ Directory "${projectName}" already exists${colors.reset}`);
    process.exit(1);
  }

  console.log(`${colors.dim}  Creating ${projectName}...${colors.reset}\n`);

  try {
    // 1. Create Project Root
    await mkdir(projectDir);

    // 2. Copy Template Files
    const args = process.argv.slice(2);
    const templateName = await resolveTemplateName(args);

    // Template validity is enforced by the existsSync(templateDir) check below,
    // which cannot drift out of sync with the templates/ directory.
    // Map short aliases to full template directory names
    const aliasMap = {
      '3d': 'starter-3d',
      tailwind: 'starter-tailwind',
      react: 'starter-react',
      fintech: 'starter-fintech',
      website: 'starter-website',
      dashboard: 'starter-dashboard',
    };
    const actualTemplate = aliasMap[templateName] || templateName || 'starter';

    const templateDir = path.join(FRAMEWORK_ROOT, 'templates', actualTemplate);

    if (!existsSync(templateDir)) {
      throw new Error(
        `Template "${actualTemplate}" not found. Available: starter, tailwind, react, fintech, website, dashboard, 3d`
      );
    }

    console.log(`${colors.blue}ℹ Using template: ${actualTemplate}${colors.reset}`);

    // Recursive copy of the template
    await cp(templateDir, projectDir, { recursive: true });

    // npm leaves .gitignore out of published packages, so write it here: without
    // one, .env and the local database would be committed.
    const gitignorePath = path.join(projectDir, '.gitignore');
    if (!existsSync(gitignorePath)) {
      await writeFile(gitignorePath, GITIGNORE);
    }

    // 3. Package.json is already copied from template
    // We just need to update the name
    const pkgPath = path.join(projectDir, 'package.json');
    const pkgData = await readFile(pkgPath, 'utf8');
    const pkgJson = JSON.parse(pkgData);

    pkgJson.name = projectName;

    await writeFile(pkgPath, JSON.stringify(pkgJson, null, 2));

    // 4. Create bin directory and provide a lightweight CLI wrapper
    // that resolves the installed @africode/core package entrypoint.
    const binDestDir = path.join(projectDir, 'bin');
    await mkdir(binDestDir, { recursive: true });

    const cliWrapper = `#!/usr/bin/env bun
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const args = process.argv.slice(2);
const cliPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/@africode/core/bin/africode.js');

if (!existsSync(cliPath)) {
  console.error("AfriCode CLI was not found in node_modules. Run 'bun install' first.");
  process.exit(1);
}

const result = spawnSync('bun', [cliPath, ...args], {
  stdio: 'inherit',
  shell: false
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 0);
`;

    await writeFile(path.join(binDestDir, 'africode.js'), cliWrapper);

    // 5. Auto-generate index.js if missing
    const srcDir = path.join(projectDir, 'src');
    await mkdir(srcDir, { recursive: true });
    const indexPath = path.join(srcDir, 'index.js');
    if (!existsSync(indexPath)) {
      const indexContent = `/**
 * AfriCode App Entry Point
 * 
 * This file exports your app. Modify as needed for your use case:
 * - Server-side rendering: import Layout from core
 * - Static site: export your components here
 * - SPA: import and initialize your router here
 */

import { Layout, html } from '@africode/core';

// Example: Simple HTML page export
export default function App() {
  return Layout({
    title: 'Welcome to AfriCode',
    children: html\`
      <main>
        <h1>Welcome to AfriCode!</h1>
        <p>Your African-centric full-stack framework is ready.</p>
        <p><a href="/components">View Components</a> | <a href="/docs">Read Docs</a></p>
      </main>
    \`
  });
}
`;
      await writeFile(indexPath, indexContent);
      console.log(`${colors.blue}ℹ Generated index.js entry point${colors.reset}`);
    }

    // 6. Success Message
    console.log(`${colors.green}✓ Project created successfully!${colors.reset}\n`);
    console.log(`${colors.bold}Your project contains:${colors.reset}`);
    console.log(`  ${colors.blue}africode.config.js${colors.reset} - Framework Configuration`);
    console.log(`  ${colors.blue}.env.example${colors.reset}       - Environment variable guide`);
    console.log(`  ${colors.blue}src/pages/${colors.reset}         - File-based routes`);
    console.log(`  ${colors.blue}src/styles/${colors.reset}        - Theme and design tokens`);
    console.log(`  ${colors.blue}src/index.js${colors.reset}       - App entry point`);
    console.log(`  ${colors.blue}bin/africode.js${colors.reset}    - Local CLI wrapper`);
    console.log(`\n${colors.bold}Next steps:${colors.reset}`);
    console.log(`  ${colors.dim}cd${colors.reset} ${projectName}`);
    console.log(`  ${colors.dim}bun install${colors.reset}`);
    console.log(`  ${colors.dim}bun run ./bin/africode.js dev${colors.reset}`);
    console.log(`\n${colors.gold}Happy coding with the rhythm of the continent!${colors.reset}\n`);
  } catch (err) {
    console.error(`${colors.red}✗ Failed to create project:${colors.reset}`, err);
    process.exit(1);
  }
}

// Allow standalone execution if run directly
if (import.meta.main) {
  const args = process.argv.slice(2);
  createProject(args[0]);
}
