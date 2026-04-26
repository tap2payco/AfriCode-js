import { describe, expect, test, beforeAll } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

describe('Theme System Maturity', () => {
    let africanityCss;

    beforeAll(() => {
        const cssPath = path.resolve(process.cwd(), 'styles/africanity.css');
        africanityCss = fs.readFileSync(cssPath, 'utf8');
    });

    test('should define base semantic tokens in :root', () => {
        expect(africanityCss).toContain('--bg-base: var(--afri-void);');
        expect(africanityCss).toContain('--text-main: var(--text-primary);');
    });

    test('should override tokens in light theme', () => {
        expect(africanityCss).toContain('[data-theme="light"] {');
        expect(africanityCss).toContain('--afri-void: #f8fafc;');
        expect(africanityCss).toContain('--text-primary: #0f172a;');
    });

    test('should not contain hardcoded dark hex values in hero component', () => {
        const heroPath = path.resolve(process.cwd(), 'components/hero.js');
        const heroSrc = fs.readFileSync(heroPath, 'utf8');
        // Should use semantic tokens, not hardcoded slate values
        expect(heroSrc).not.toContain("var(--slate-950,");
        expect(heroSrc).not.toContain("var(--slate-400,");
        expect(heroSrc).toContain('var(--bg-base,');
        expect(heroSrc).toContain('var(--text-secondary,');
    });

    test('should not contain hardcoded dark hex values in navbar component', () => {
        const navPath = path.resolve(process.cwd(), 'components/navbar.js');
        const navSrc = fs.readFileSync(navPath, 'utf8');
        // Should NOT declare its own --glass-bg, --text-primary, etc. (blocks inheritance)
        expect(navSrc).not.toContain("--glass-bg: rgba(15, 23, 42,");
        expect(navSrc).not.toContain("--text-primary: #f8fafc;");
        // Mobile menu background should use semantic token
        expect(navSrc).toContain('var(--bg-base,');
    });

    test('section component should use semantic tokens for variant backgrounds', () => {
        const secPath = path.resolve(process.cwd(), 'components/section.js');
        const secSrc = fs.readFileSync(secPath, 'utf8');
        expect(secSrc).toContain('var(--bg-surface,');
        expect(secSrc).not.toContain("linear-gradient(135deg, #0f172a");
    });
});
