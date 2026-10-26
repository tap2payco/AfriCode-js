/**
 * AfriCode Bun Builder
 * Builds optimized distribution bundles for npm/browser
 *
 * Usage:
 *   bun build.ts
 *   bun run build (from package.json)
 */

import { build } from 'bun';
import { rm, mkdir, writeFile, cp } from 'fs/promises';
import path from 'path';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

async function buildFramework() {
  console.log(`\n${colors.green}🚀 AfriCode Framework Builder${colors.reset}`);
  console.log(`${colors.blue}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}\n`);

  const distDir = './dist';
  const startTime = performance.now();

  try {
    // Clean dist directory
    console.log(`${colors.yellow}1. Cleaning distribution directory...${colors.reset}`);
    await rm(distDir, { recursive: true, force: true });
    await mkdir(distDir, { recursive: true });
    console.log(`   ✓ Cleaned\n`);

    // Build ESM bundle
    console.log(`${colors.yellow}2. Building ESM bundle...${colors.reset}`);
    const esmResult = await build({
      entrypoints: ['./core/sdk-browser.js'],
      outdir: distDir,
      format: 'esm',
      minify: {
        syntax: true,
        whitespace: true,
        identifiers: true,
      },
      sourcemap: 'external',
      splitting: false,
      target: 'browser',
      // react is an optional peer used only by components/react.js (af-react),
      // and bun:sqlite is server-only. Bundling either fails the browser
      // build; consumers resolve react through their own import map.
      external: ['react', 'react-dom', 'react-dom/client', 'bun:sqlite'],
      naming: 'africode.[ext]',
    });

    if (!esmResult.success) {
      console.error('Build logs:', esmResult.logs);
      throw new Error(`ESM build failed: ${esmResult.logs.map((l) => l.message).join(', ')}`);
    }

    console.log(`   ${colors.green}✓ Built africode.js${colors.reset}`);
    console.log(`   ${colors.blue}   Logs: ${esmResult.logs.length} message(s)${colors.reset}\n`);

    // Build components entry point
    console.log(`${colors.yellow}3. Building components library...${colors.reset}`);
    const componentsResult = await build({
      entrypoints: ['./components/index.js'],
      outdir: distDir,
      format: 'esm',
      minify: {
        syntax: true,
        whitespace: true,
        identifiers: true,
      },
      sourcemap: 'external',
      splitting: false,
      target: 'browser',
      external: ['react', 'react-dom', 'react-dom/client', 'bun:sqlite'],
      naming: 'components.[ext]',
    });

    if (!componentsResult.success) {
      throw new Error(`Components build failed`);
    }

    console.log(`   ${colors.green}✓ Built components.js${colors.reset}\n`);

    // Copy styles
    console.log(`${colors.yellow}4. Copying CSS assets...${colors.reset}`);
    await cp('./styles', path.join(distDir, 'styles'), { recursive: true });
    console.log(`   ${colors.green}✓ Copied styles directory${colors.reset}\n`);

    // Generate bundle report
    console.log(`${colors.yellow}5. Generating build report...${colors.reset}`);

    const stats = {
      timestamp: new Date().toISOString(),
      version: JSON.parse(await Bun.file('package.json').text()).version,
      bundles: {
        core: {
          file: 'africode.js',
          format: 'ESM',
          minified: true,
        },
        components: {
          file: 'components.js',
          format: 'ESM',
          minified: true,
        },
        styles: {
          files: ['styles/africanity.css', 'styles/typography.css'],
        },
      },
      buildTime: `${(performance.now() - startTime).toFixed(2)}ms`,
    };

    await writeFile(path.join(distDir, 'build-info.json'), JSON.stringify(stats, null, 2));

    console.log(`   ${colors.green}✓ Build report generated\n${colors.reset}`);

    // Summary
    console.log(`${colors.green}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    console.log(`${colors.green}✅ Build completed successfully!${colors.reset}\n`);
    console.log(`   ${colors.blue}Output directory: ./dist${colors.reset}`);
    console.log(
      `   ${colors.blue}Build time: ${(performance.now() - startTime).toFixed(2)}ms${colors.reset}\n`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`\n${colors.red}❌ Build failed${colors.reset}`);
    console.error(`${colors.red}Error: ${message}${colors.reset}\n`);
    process.exit(1);
  }
}

// Run the build
buildFramework();
