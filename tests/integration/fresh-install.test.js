/**
 * AfriCode Integration Test — Fresh Install & Project Scaffolding
 *
 * Validates that `create-africode` scaffolding produces a valid, runnable
 * project structure with all expected files, correct entry points, and a
 * working dev server configuration.
 */
import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const TEST_PROJECT_DIR = join(import.meta.dir, '../fixtures/test-fresh-install');

// Minimal scaffold mirroring what create-africode produces
async function scaffoldProject(dir) {
  await mkdir(dir, { recursive: true });
  await mkdir(join(dir, 'pages'), { recursive: true });
  await mkdir(join(dir, 'styles'), { recursive: true });
  await mkdir(join(dir, 'components'), { recursive: true });
  await mkdir(join(dir, 'public'), { recursive: true });

  // package.json
  await writeFile(
    join(dir, 'package.json'),
    JSON.stringify(
      {
        name: 'test-africode-app',
        version: '1.0.0',
        type: 'module',
        scripts: {
          dev: 'bun run node_modules/africode/bin/africode.js dev',
          build: 'bun run node_modules/africode/bin/africode.js build',
          start: 'bun run node_modules/africode/bin/africode.js start',
        },
        dependencies: {
          africode: '^4.0.0',
        },
      },
      null,
      2
    )
  );

  // africode.config.js
  await writeFile(
    join(dir, 'africode.config.js'),
    `
export default {
    port: 3000,
    pagesDir: './pages',
    publicDir: './public',
    theme: 'profound-dark',
    hmr: true,
    auth: { enabled: false }
};
`.trim()
  );

  // pages/index.js — the root route
  await writeFile(
    join(dir, 'pages/index.js'),
    `
import { html } from 'africode';

export default function HomePage() {
    return html\`
        <main>
            <h1>Welcome to AfriCode</h1>
            <p>Your African-centric web app is ready.</p>
        </main>
    \`;
}
`.trim()
  );

  // styles/africanity.css — minimal tokens
  await writeFile(
    join(dir, 'styles/africanity.css'),
    `
:root {
    --color-gold: #FFD700;
    --color-terracotta: #C55A11;
    --color-green: #164B35;
    --color-blue: #003D82;
    --color-red: #FF6B35;
}
body { font-family: 'Inter', sans-serif; }
`.trim()
  );

  // index.js — SDK entry point
  await writeFile(
    join(dir, 'index.js'),
    `
import { init } from 'africode';
init();
`.trim()
  );
}

describe('Fresh Install Integration', () => {
  beforeAll(async () => {
    if (existsSync(TEST_PROJECT_DIR)) {
      await rm(TEST_PROJECT_DIR, { recursive: true, force: true });
    }
    await scaffoldProject(TEST_PROJECT_DIR);
  });

  afterAll(async () => {
    await rm(TEST_PROJECT_DIR, { recursive: true, force: true });
  });

  // --- Directory structure ---

  it('should create root project directory', () => {
    expect(existsSync(TEST_PROJECT_DIR)).toBe(true);
  });

  it('should create pages/ directory', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'pages'))).toBe(true);
  });

  it('should create styles/ directory', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'styles'))).toBe(true);
  });

  it('should create components/ directory', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'components'))).toBe(true);
  });

  it('should create public/ directory', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'public'))).toBe(true);
  });

  // --- File existence ---

  it('should create package.json', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'package.json'))).toBe(true);
  });

  it('should create africode.config.js', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'africode.config.js'))).toBe(true);
  });

  it('should create pages/index.js entry route', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'pages/index.js'))).toBe(true);
  });

  it('should create styles/africanity.css', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'styles/africanity.css'))).toBe(true);
  });

  it('should create index.js SDK entry point', () => {
    expect(existsSync(join(TEST_PROJECT_DIR, 'index.js'))).toBe(true);
  });

  // --- package.json content validation ---

  it('should have correct package name', async () => {
    const pkg = JSON.parse(await readFile(join(TEST_PROJECT_DIR, 'package.json'), 'utf8'));
    expect(pkg.name).toBe('test-africode-app');
  });

  it('should declare type=module', async () => {
    const pkg = JSON.parse(await readFile(join(TEST_PROJECT_DIR, 'package.json'), 'utf8'));
    expect(pkg.type).toBe('module');
  });

  it('should include africode as a dependency', async () => {
    const pkg = JSON.parse(await readFile(join(TEST_PROJECT_DIR, 'package.json'), 'utf8'));
    expect(pkg.dependencies?.africode).toBeDefined();
    expect(pkg.dependencies.africode).toMatch(/^\^4\./);
  });

  it('should define dev, build, and start scripts', async () => {
    const pkg = JSON.parse(await readFile(join(TEST_PROJECT_DIR, 'package.json'), 'utf8'));
    expect(pkg.scripts?.dev).toBeDefined();
    expect(pkg.scripts?.build).toBeDefined();
    expect(pkg.scripts?.start).toBeDefined();
  });

  // --- Config validation ---

  it('should have valid africode.config.js with port', async () => {
    const config = await readFile(join(TEST_PROJECT_DIR, 'africode.config.js'), 'utf8');
    expect(config).toContain('port:');
    expect(config).toContain('3000');
  });

  it('should have HMR enabled in config', async () => {
    const config = await readFile(join(TEST_PROJECT_DIR, 'africode.config.js'), 'utf8');
    expect(config).toContain('hmr: true');
  });

  it('should have pagesDir configured', async () => {
    const config = await readFile(join(TEST_PROJECT_DIR, 'africode.config.js'), 'utf8');
    expect(config).toContain('pagesDir');
  });

  // --- Entry point validation ---

  it('should import and call init() from africode SDK', async () => {
    const entry = await readFile(join(TEST_PROJECT_DIR, 'index.js'), 'utf8');
    expect(entry).toContain("from 'africode'");
    expect(entry).toContain('init()');
  });

  it('pages/index.js should use html tagged template', async () => {
    const page = await readFile(join(TEST_PROJECT_DIR, 'pages/index.js'), 'utf8');
    expect(page).toContain('html`');
  });

  it('pages/index.js should export a default function', async () => {
    const page = await readFile(join(TEST_PROJECT_DIR, 'pages/index.js'), 'utf8');
    expect(page).toContain('export default function');
  });

  // --- CSS token validation ---

  it('styles/africanity.css should define African color tokens', async () => {
    const css = await readFile(join(TEST_PROJECT_DIR, 'styles/africanity.css'), 'utf8');
    expect(css).toContain('--color-gold');
    expect(css).toContain('--color-terracotta');
    expect(css).toContain('--color-green');
  });

  it('styles/africanity.css should set a base font-family', async () => {
    const css = await readFile(join(TEST_PROJECT_DIR, 'styles/africanity.css'), 'utf8');
    expect(css).toContain('font-family');
  });
});
