import { describe, expect, test, beforeAll } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

describe('Tailwind Adapter Foundation', () => {
    let baseSrc;

    beforeAll(() => {
        const basePath = path.resolve(process.cwd(), 'components/base.js');
        baseSrc = fs.readFileSync(basePath, 'utf8');
    });

    test('AfriCodeComponent should expose globalSheets static array', () => {
        expect(baseSrc).toContain('static globalSheets = [];');
    });

    test('AfriCodeComponent should have injectGlobalSheet static method', () => {
        expect(baseSrc).toContain('static injectGlobalSheet(sheet)');
    });

    test('loadStyles should spread globalSheets into adoptedStyleSheets', () => {
        expect(baseSrc).toContain('...AfriCodeComponent.globalSheets');
    });

    test('injectGlobalSheet should validate CSSStyleSheet type', () => {
        expect(baseSrc).toContain('instanceof CSSStyleSheet');
    });
});

describe('Tailwind Starter Template', () => {
    const templateDir = path.resolve(process.cwd(), 'templates/starter-tailwind');

    test('starter-tailwind template directory should exist', () => {
        expect(fs.existsSync(templateDir)).toBe(true);
    });

    test('should include tailwind.css entry file', () => {
        const twCss = path.join(templateDir, 'src/styles/tailwind.css');
        expect(fs.existsSync(twCss)).toBe(true);
    });

    test('should include tailwind-loader.js', () => {
        const loader = path.join(templateDir, 'src/tailwind-loader.js');
        expect(fs.existsSync(loader)).toBe(true);
        const src = fs.readFileSync(loader, 'utf8');
        expect(src).toContain('injectGlobalSheet');
    });

    test('should include tailwind.config.cjs', () => {
        const configFile = path.join(templateDir, 'tailwind.config.cjs');
        expect(fs.existsSync(configFile)).toBe(true);
        const src = fs.readFileSync(configFile, 'utf8');
        expect(src).toContain('module.exports');
        expect(src).toContain('./src/**/*.{js,ts,jsx,tsx,html}');
    });

    test('package.json should include tailwindcss dependency', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(templateDir, 'package.json'), 'utf8'));
        expect(pkg.devDependencies).toBeDefined();
        expect(pkg.devDependencies.tailwindcss).toBeDefined();
    });

    test('package.json should include build:css script', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(templateDir, 'package.json'), 'utf8'));
        expect(pkg.scripts['build:css']).toBeDefined();
    });
});
