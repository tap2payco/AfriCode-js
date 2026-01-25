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

const args = process.argv.slice(2);
const projectName = args[0] || 'africode-app';

const colors = {
  green: '\x1b[32m',
  gold: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m'
};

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

  // 2. Recursive Copy of Core Framework Directories
  const dirsToCopy = ['core', 'styles', 'components', 'pages'];

  for (const dir of dirsToCopy) {
    const src = path.join(FRAMEWORK_ROOT, dir);
    const dest = path.join(projectDir, dir);

    // Check if source exists (during dev it might be patchy)
    if (existsSync(src)) {
      await cp(src, dest, { recursive: true });
      // console.log(`${colors.green}✓ Copied ${dir}${colors.reset}`);
    } else {
      console.warn(`${colors.gold}⚠ Warning: Could not find source directory ${dir}${colors.reset}`);
      await mkdir(dest, { recursive: true }); // Ensure empty dir exists at least
    }
  }

  // 3. Create Package.json
  // We explicitly create a new package.json instead of copying the framework's one
  // so the user gets a clean slate (no dev dependencies of the framework itself).
  const packageJson = {
    name: projectName,
    version: "0.1.0",
    type: "module",
    scripts: {
      dev: "bun run bin/africode.js dev",
      build: "bun run bin/africode.js build"
    },
    dependencies: {}
  };

  await writeFile(
    path.join(projectDir, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  );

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

  // 5. Success Message
  console.log(`${colors.green}✓ Project created successfully!${colors.reset}\n`);
  console.log(`${colors.bold}Your project contains:${colors.reset}`);
  console.log(`  ${colors.blue}core/${colors.reset}       - State & Pattern Engine`);
  console.log(`  ${colors.blue}components/${colors.reset} - 24+ UI Components`);
  console.log(`  ${colors.blue}styles/${colors.reset}     - Design Tokens`);
  console.log(`  ${colors.blue}pages/${colors.reset}      - Documentation & Demos`);
  console.log(`\n${colors.bold}Next steps:${colors.reset}`);
  console.log(`  ${colors.dim}cd${colors.reset} ${projectName}`);
  console.log(`  ${colors.dim}bun run${colors.reset} dev\n`);
  console.log(`${colors.gold}Happy coding with the rhythm of the continent!${colors.reset}\n`);

} catch (err) {
  console.error(`${colors.red}✗ Failed to create project:${colors.reset}`, err);
  process.exit(1);
}
