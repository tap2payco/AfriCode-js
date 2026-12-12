import { describe, expect, test } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

const marketingDir = path.resolve(process.cwd(), 'marketing-site');
const pages = [
  'index.html',
  'showcase.html',
  'docs.html',
  'components.html',
  'blog.html',
  'templates.html',
  'contact.html',
];
const topLevelLinks = [
  'index.html',
  'showcase.html',
  'docs.html',
  'components.html',
  'blog.html',
  'templates.html',
  'contact.html',
];

function readPage(page) {
  return fs.readFileSync(path.join(marketingDir, page), 'utf8');
}

function getNavbar(html) {
  const match = html.match(/<nav class="navbar">[\s\S]*?<\/nav>/);
  return match?.[0] || '';
}

describe('Marketing Site Navigation', () => {
  test('all marketing pages use a language select dropdown', () => {
    for (const page of pages) {
      const html = readPage(page);
      const nav = getNavbar(html);

      expect(nav).toContain('class="language-select"');
      expect(nav).toContain('aria-label="Select language"');
      expect(nav).toContain('<option value="en">English</option>');
      expect(nav).toContain('<option value="sw">Kiswahili</option>');
      expect(nav).toContain('<option value="yo">Yoruba</option>');
      expect(nav).toContain('<option value="am">Amharic</option>');
      expect(nav).not.toContain('class="lang-btn"');
      expect(nav).not.toContain('class="language-switcher"');
    }
  });

  test('top navbar links point to separate pages, not homepage sections', () => {
    for (const page of pages) {
      const nav = getNavbar(readPage(page));

      for (const href of topLevelLinks) {
        expect(nav).toContain(`href="${href}"`);
      }

      expect(nav).not.toContain('href="#');
      expect(nav).not.toContain('href="index.html#');
    }
  });

  test('each page marks exactly one active top-level nav item', () => {
    const expectedActive = {
      'index.html': 'Home',
      'showcase.html': 'Showcase',
      'docs.html': 'Docs',
      'components.html': 'Components',
      'blog.html': 'Blog',
      'templates.html': 'Templates',
      'contact.html': 'Contact',
    };

    for (const page of pages) {
      const nav = getNavbar(readPage(page));
      const activeMatches = [
        ...nav.matchAll(/<a\b[^>]*class="nav-link active"[^>]*>([^<]+)<\/a>/g),
      ].map((match) => match[1]);

      expect(activeMatches).toEqual([expectedActive[page]]);
    }
  });

  test('language script initializes select dropdowns instead of button groups', () => {
    const script = fs.readFileSync(path.join(marketingDir, 'scripts/main.js'), 'utf8');

    expect(script).toContain('initializeLanguageSelects');
    expect(script).toContain("document.querySelectorAll('.language-select')");
    expect(script).toContain("select.addEventListener('change'");
    expect(script).not.toContain("document.querySelectorAll('.lang-btn')");
  });

  test('marketing pages load shared JavaScript exactly once', () => {
    for (const page of pages) {
      const html = readPage(page);
      const scriptIncludes = [...html.matchAll(/<script src="scripts\/main\.js"/g)];

      expect(scriptIncludes.length).toBe(1);
      expect(html).toContain('<script src="scripts/main.js" defer></script>');
    }
  });

  test('marketing package metadata avoids stale positioning', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(marketingDir, 'package.json'), 'utf8'));
    const serialized = JSON.stringify(pkg).toLowerCase();

    expect(serialized).toContain('bun-native');
    expect(serialized).toContain('starter');
    expect(serialized).toContain('a2ui');
    expect(serialized).not.toContain('websocket');
    expect(serialized).not.toContain('orm');
  });
});
