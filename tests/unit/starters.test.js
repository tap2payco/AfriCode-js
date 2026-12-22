import { spawnSync } from 'node:child_process';
import os from 'node:os';
import { describe, expect, test } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

describe('Starter Template Structure', () => {
  const requiredFiles = [
    'africode.config.js',
    '.env.example',
    'package.json',
    'src/pages/index.js',
    'src/styles/main.css',
  ];

  const variants = [
    'starter',
    'starter-tailwind',
    'starter-react',
    'starter-fintech',
    'starter-website',
    'starter-dashboard',
  ];

  for (const variant of variants) {
    describe(`templates/${variant}`, () => {
      const templateDir = path.resolve(process.cwd(), 'templates', variant);

      test(`${variant} directory should exist`, () => {
        expect(fs.existsSync(templateDir)).toBe(true);
      });

      for (const file of requiredFiles) {
        test(`should contain ${file}`, () => {
          expect(fs.existsSync(path.join(templateDir, file))).toBe(true);
        });
      }

      test('package.json should have dev and build scripts', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(templateDir, 'package.json'), 'utf8'));
        expect(pkg.scripts.dev).toBeDefined();
        expect(pkg.scripts.build).toBeDefined();
      });

      test('package.json should use the local AfriCode CLI entrypoint', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(templateDir, 'package.json'), 'utf8'));
        expect(pkg.scripts.dev).toContain('bun run ./bin/africode.js dev');
        expect(pkg.scripts.build).toContain('bun run ./bin/africode.js build');
        expect(pkg.scripts.migrate).toContain('bun run ./bin/africode.js migrate');
      });

      test('package.json should depend on @africode/core', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(templateDir, 'package.json'), 'utf8'));
        const depName = Object.keys(pkg.dependencies || {}).find(
          (name) => name === '@africode/core' || name === 'africode'
        );
        expect(depName).toBe('@africode/core');
      });

      test('package.json should use the current framework package version', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(templateDir, 'package.json'), 'utf8'));
        const rootPkg = JSON.parse(
          fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')
        );
        const version = pkg.dependencies?.['@africode/core'];

        expect(version).toBe(`^${rootPkg.version}`);
      });

      test('index.html should include an import map for browser module resolution', () => {
        const html = fs.readFileSync(path.join(templateDir, 'src/pages/index.html'), 'utf8');
        expect(html).toContain('<script type="importmap">');
      });

      test('africode.config.js should define src directory structure', () => {
        const cfg = fs.readFileSync(path.join(templateDir, 'africode.config.js'), 'utf8');
        expect(cfg).toContain("src: 'src'");
        expect(cfg).toContain("pages: 'src/pages'");
      });

      test('.env.example should include common runtime guidance', () => {
        const env = fs.readFileSync(path.join(templateDir, '.env.example'), 'utf8');
        expect(env).toContain('PORT=3000');
        expect(env).toContain('DB_FILE=');
      });
    });
  }
});

describe('Starter Environment Guidance', () => {
  test('fintech starter should include sandbox payment, identity, and compliance keys', () => {
    const env = fs.readFileSync(
      path.resolve(process.cwd(), 'templates/starter-fintech/.env.example'),
      'utf8'
    );
    expect(env).toContain('PAYMENT_PROVIDER=sandbox');
    expect(env).toContain('PAYMENT_SECRET_KEY=sk_test_africode');
    expect(env).toContain('NIDA_CIG_BASE_URL=');
    expect(env).toContain('TIPS_BASE_URL=');
    expect(env).toContain('AML_DAILY_LIMIT_TZS=');
    expect(env).toContain('WEBHOOK_SIGNING_SECRET=');
  });

  test('dashboard starter should include analytics and admin placeholders', () => {
    const env = fs.readFileSync(
      path.resolve(process.cwd(), 'templates/starter-dashboard/.env.example'),
      'utf8'
    );
    expect(env).toContain('ANALYTICS_SOURCE=mock');
    expect(env).toContain('ANALYTICS_REFRESH_SECONDS=');
    expect(env).toContain('ADMIN_EMAIL=');
    expect(env).toContain('ADMIN_PASSWORD=');
    expect(env).toContain('REPORTS_ENABLED=');
  });

  test('website starter should include public site and content placeholders', () => {
    const env = fs.readFileSync(
      path.resolve(process.cwd(), 'templates/starter-website/.env.example'),
      'utf8'
    );
    expect(env).toContain('PUBLIC_SITE_URL=');
    expect(env).toContain('PUBLIC_SITE_NAME=');
    expect(env).toContain('CONTACT_TO_EMAIL=');
    expect(env).toContain('NEWSLETTER_PROVIDER=mock');
  });
});

describe('Fintech Starter API Proof', () => {
  const fintechDir = path.resolve(process.cwd(), 'templates/starter-fintech');
  const apiFiles = [
    'src/pages/api/auth.js',
    'src/pages/api/dashboard.js',
    'src/pages/api/wallet.js',
    'src/pages/api/transfer.js',
    'src/pages/api/webhooks/payment.js',
  ];

  for (const file of apiFiles) {
    test(`starter-fintech should include ${file}`, () => {
      expect(fs.existsSync(path.join(fintechDir, file))).toBe(true);
    });
  }

  test('starter-fintech transfer route should model validation and compliance decisions', () => {
    const src = fs.readFileSync(path.join(fintechDir, 'src/pages/api/transfer.js'), 'utf8');
    expect(src).toContain('RECIPIENT_REQUIRED');
    expect(src).toContain('AMOUNT_REQUIRED');
    expect(src).toContain('AML_LIMIT_EXCEEDED');
    expect(src).toContain('pending_settlement');
  });

  test('starter-fintech webhook route should require a signing secret', () => {
    const src = fs.readFileSync(path.join(fintechDir, 'src/pages/api/webhooks/payment.js'), 'utf8');
    expect(src).toContain('WEBHOOK_SIGNING_SECRET');
    expect(src).toContain('INVALID_SIGNATURE');
    expect(src).toContain('x-africode-signature');
  });

  test('starter-fintech dashboard should call every scaffolded API route', () => {
    const page = fs.readFileSync(path.join(fintechDir, 'src/pages/index.html'), 'utf8');
    const app = fs.readFileSync(path.join(fintechDir, 'src/pages/index.js'), 'utf8');

    for (const src of [page, app]) {
      expect(src).toContain("fetch('/api/auth'");
      expect(src).toContain("fetch('/api/wallet'");
      expect(src).toContain("fetch('/api/transfer'");
      expect(src).toContain("fetch('/api/webhooks/payment'");
      expect(src).toContain('replaceChildren');
      expect(src).not.toContain('innerHTML');
    }
  });

  test('starter-fintech theme should expose light and dark CSS tokens', () => {
    const css = fs.readFileSync(path.join(fintechDir, 'src/styles/main.css'), 'utf8');
    expect(css).toContain(':root');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain('--bg:');
    expect(css).toContain('--surface:');
    expect(css).toContain('--primary:');
  });
});

describe('Dashboard Starter Proof', () => {
  const dashboardDir = path.resolve(process.cwd(), 'templates/starter-dashboard');

  test('starter-dashboard should include an analytics API route', () => {
    expect(fs.existsSync(path.join(dashboardDir, 'src/pages/api/analytics.js'))).toBe(true);
    const src = fs.readFileSync(path.join(dashboardDir, 'src/pages/api/analytics.js'), 'utf8');
    expect(src).toContain('metrics');
    expect(src).toContain('activity');
    expect(src).toContain('ANALYTICS_SOURCE');
  });

  test('starter-dashboard shell should call analytics API and render safely', () => {
    const page = fs.readFileSync(path.join(dashboardDir, 'src/pages/index.html'), 'utf8');
    const app = fs.readFileSync(path.join(dashboardDir, 'src/pages/index.js'), 'utf8');

    for (const src of [page, app]) {
      expect(src).toContain("fetch('/api/analytics'");
      expect(src).toContain('dashboard-shell');
      expect(src).toContain('activity-list');
      expect(src).toContain('replaceChildren');
      expect(src).not.toContain('innerHTML');
    }
  });

  test('starter-dashboard theme should expose light and dark CSS tokens', () => {
    const css = fs.readFileSync(path.join(dashboardDir, 'src/styles/main.css'), 'utf8');
    expect(css).toContain(':root');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain('--bg:');
    expect(css).toContain('--surface:');
    expect(css).toContain('--primary:');
  });
});

describe('Website Starter Proof', () => {
  const websiteDir = path.resolve(process.cwd(), 'templates/starter-website');

  test('starter-website should include polished page sections in both entries', () => {
    const page = fs.readFileSync(path.join(websiteDir, 'src/pages/index.html'), 'utf8');
    const app = fs.readFileSync(path.join(websiteDir, 'src/pages/index.js'), 'utf8');

    for (const src of [page, app]) {
      expect(src).toContain('site-shell');
      expect(src).toContain('id="features"');
      expect(src).toContain('id="proof"');
      expect(src).toContain('id="contact"');
      expect(src).toContain('class="signup"');
      expect(src).toContain('theme-toggle');
      expect(src).not.toContain('innerHTML');
    }
  });

  test('starter-website theme should expose light and dark CSS tokens', () => {
    const css = fs.readFileSync(path.join(websiteDir, 'src/styles/main.css'), 'utf8');
    expect(css).toContain(':root');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain('--bg:');
    expect(css).toContain('--surface:');
    expect(css).toContain('--primary:');
  });
});

describe('CLI Template Support', () => {
  // Each alias must scaffold its own starter. Checked by running the
  // scaffolder, not by searching its source for a particular spelling.
  const aliases = {
    tailwind: 'tailwind.config.cjs',
    react: 'src/pages/index.js',
    fintech: 'src/pages/api/transfer.js',
    website: 'src/pages/index.html',
    dashboard: 'src/pages/api/analytics.js',
    '3d': 'components/af-model-viewer.js',
  };

  test('create-africode scaffolds the starter each alias names', () => {
    const cliPath = path.resolve(process.cwd(), 'bin/create-africode.js');
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'africode-aliases-'));
    try {
      for (const [alias, marker] of Object.entries(aliases)) {
        const result = spawnSync(process.execPath, [cliPath, `app-${alias}`, '--template', alias], {
          cwd: work,
          encoding: 'utf8',
          env: { ...process.env, CI: '1' },
        });
        expect(result.status, `${alias}: ${result.stderr}`).toBe(0);
        const app = path.join(work, `app-${alias}`);
        expect(fs.existsSync(path.join(app, marker)), `${alias} -> ${marker}`).toBe(true);
        const pkg = JSON.parse(fs.readFileSync(path.join(app, 'package.json'), 'utf8'));
        expect(pkg.name).toBe(`app-${alias}`);
        expect(pkg.engines?.bun).toBe('>=1.3.12');
      }
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
    }
  });

  test('create-africode.js should offer interactive starter selection when no template is passed', () => {
    const cliPath = path.resolve(process.cwd(), 'bin/create-africode.js');
    const cliSrc = fs.readFileSync(cliPath, 'utf8');
    expect(cliSrc).toContain('Choose a starter template');
    expect(cliSrc).toContain('starter-fintech');
    expect(cliSrc).toContain('starter-dashboard');
  });

  test('create-africode.js should scaffold a CLI wrapper that targets the installed package entrypoint', () => {
    const cliPath = path.resolve(process.cwd(), 'bin/create-africode.js');
    const cliSrc = fs.readFileSync(cliPath, 'utf8');
    expect(cliSrc).toContain('@africode/core/bin/africode.js');
    expect(cliSrc).toContain("Run 'bun install' first.");
  });

  test('create-africode.js fallback entry should import from the installed package', () => {
    const cliPath = path.resolve(process.cwd(), 'bin/create-africode.js');
    const cliSrc = fs.readFileSync(cliPath, 'utf8');
    expect(cliSrc).toContain("import { Layout, html } from '@africode/core';");
    expect(cliSrc).not.toContain("from './core/server/render.js'");
    expect(cliSrc).not.toContain("from './core/html.js'");
  });

  test('create-africode.js success message should describe actual scaffolded files', () => {
    const cliPath = path.resolve(process.cwd(), 'bin/create-africode.js');
    const cliSrc = fs.readFileSync(cliPath, 'utf8');
    expect(cliSrc).toContain('.env.example');
    expect(cliSrc).toContain('File-based routes');
    expect(cliSrc).toContain('Theme and design tokens');
    expect(cliSrc).toContain('Local CLI wrapper');
    expect(cliSrc).not.toContain('src/components/${colors.reset}    - 24+ UI Components');
    expect(cliSrc).not.toContain('Documentation & Demos');
  });
});

describe('Starter Template Pages Actually Render', () => {
  // The checks above verify a template's *structure* — that files exist and
  // package.json is right. They all passed while the website starter threw a
  // 500 on the very first page load of a fresh scaffold, because its prose
  // contained an unescaped backtick:
  //
  //   <p>The `.env.example` file includes ...</p>
  //
  // inside an html`...` template literal. The backtick closed the template,
  // so `.env` became a property access on the result and `.example`...`` tag-
  // called undefined: "undefined is not an object". It parses fine, so no
  // syntax check catches it — only rendering does.
  const variants = [
    'starter',
    'starter-tailwind',
    'starter-react',
    'starter-fintech',
    'starter-website',
    'starter-dashboard',
    'starter-3d',
  ];

  // Resolve '@africode/core' the way a scaffolded project does, by
  // self-linking this repo into node_modules. Rewriting the specifier
  // instead would only fix the top-level file and miss transitive imports —
  // which is how a stale 'africode/components/base.js' import in the
  // tailwind starter's loader went unnoticed. node_modules is gitignored, so
  // the link is local to the checkout.
  const selfLink = path.resolve('node_modules/@africode/core');
  if (!fs.existsSync(selfLink)) {
    fs.mkdirSync(path.dirname(selfLink), { recursive: true });
    fs.symlinkSync(path.resolve('.'), selfLink, 'dir');
  }

  /** Load and render a template's index page using its real imports. */
  async function renderTemplatePage(variant) {
    const src = path.resolve('templates', variant, 'src/pages/index.js');
    const mod = await import(`${src}?t=${Date.now()}`);
    const data = typeof mod.loader === 'function' ? await mod.loader({}) : {};
    return String(mod.default({ data }));
  }

  for (const variant of variants) {
    test(`${variant} index page renders without throwing`, async () => {
      const out = await renderTemplatePage(variant);
      expect(out.length).toBeGreaterThan(200);
      expect(out).toContain('<html');
    });

    test(`${variant} index page has a balanced html template literal`, () => {
      const src = path.join('templates', variant, 'src/pages/index.js');
      const code = fs.readFileSync(src, 'utf8');
      // Exactly one html`...` template: an opening and a closing backtick.
      // Any extra means prose has leaked a backtick into the literal.
      expect(code.split('`').length - 1).toBe(2);
    });

    test(`${variant} index page renders no literal "undefined"`, async () => {
      const out = await renderTemplatePage(variant);
      expect(out).not.toContain('undefined');
    });
  }
});
