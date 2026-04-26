#!/usr/bin/env bun
/**
 * create-africode
 * 
 * Scaffolds a new AfriCode project by copying the live framework files.
 * usage: bunx create-africode my-app
 * 
 * @module bin/create-africode
 */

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
  dim: '\x1b[2m'
};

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
    // Support --template arg
    // node bin/create-africode.js my-app --template 3d
    const args = process.argv;
    const templateIdx = args.indexOf('--template');
    const templateName = templateIdx > -1 ? args[templateIdx + 1] : 'starter';

    // Validate template
    const validTemplates = ['starter', 'starter-3d', 'starter-tailwind', 'starter-react', '3d', 'tailwind', 'react'];
    // Map short aliases to full template directory names
    const aliasMap = { '3d': 'starter-3d', 'tailwind': 'starter-tailwind', 'react': 'starter-react' };
    const actualTemplate = aliasMap[templateName] || templateName || 'starter';

    const templateDir = path.join(FRAMEWORK_ROOT, 'templates', actualTemplate);

    if (!existsSync(templateDir)) {
      throw new Error(`Template "${actualTemplate}" not found. Available: starter, tailwind, react, 3d`);
    }

    console.log(`${colors.blue}ℹ Using template: ${actualTemplate}${colors.reset}`);

    // Recursive copy of the template
    await cp(templateDir, projectDir, { recursive: true });


    // 3. Package.json is already copied from template
    // We just need to update the name
    const pkgPath = path.join(projectDir, 'package.json');
    const pkgData = await readFile(pkgPath, 'utf8');
    const pkgJson = JSON.parse(pkgData);

    pkgJson.name = projectName;

    await writeFile(pkgPath, JSON.stringify(pkgJson, null, 2));

    // 4. Create bin directory and copy CLI tool (africode.js)
    // This allows 'bun run bin/africode.js dev' to work in the new project
    const binSrc = path.join(FRAMEWORK_ROOT, 'bin', 'africode.js');
    const binDestDir = path.join(projectDir, 'bin');
    await mkdir(binDestDir, { recursive: true });

    if (existsSync(binSrc)) {
      await cp(binSrc, path.join(binDestDir, 'africode.js'));
    } else {
      console.error(`${colors.red}✗ Critical: CLI entry point not found${colors.reset}`);
    }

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

import { Layout } from './core/server/render.js';
import { html } from './core/html.js';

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
    console.log(`  ${colors.blue}src/components/${colors.reset}    - 24+ UI Components`);
    console.log(`  ${colors.blue}src/styles/${colors.reset}        - Design Tokens`);
    console.log(`  ${colors.blue}src/pages/${colors.reset}         - Documentation & Demos`);
    console.log(`  ${colors.blue}src/index.js${colors.reset}       - App Entry Point (auto-generated)`);
    console.log(`\n${colors.bold}Next steps:${colors.reset}`);
    console.log(`  ${colors.dim}cd${colors.reset} ${projectName}`);
    console.log(`  ${colors.dim}bun install${colors.reset} (if needed)`);
    console.log(`  ${colors.dim}bun run${colors.reset} dev\n`);
    console.log(`${colors.gold}Happy coding with the rhythm of the continent!${colors.reset}\n`);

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
