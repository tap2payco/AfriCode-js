import { describe, expect, test } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

describe('Starter Template Structure', () => {
    const requiredFiles = [
        'africode.config.js',
        '.env.example',
        'package.json',
        'src/pages/index.js',
        'src/styles/main.css'
    ];

    const variants = ['starter', 'starter-tailwind', 'starter-react'];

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

            test('africode.config.js should define src directory structure', () => {
                const cfg = fs.readFileSync(path.join(templateDir, 'africode.config.js'), 'utf8');
                expect(cfg).toContain("src: 'src'");
                expect(cfg).toContain("pages: 'src/pages'");
            });
        });
    }
});

describe('CLI Template Support', () => {
    test('create-africode.js should support tailwind and react templates', () => {
        const cliPath = path.resolve(process.cwd(), 'bin/create-africode.js');
        const cliSrc = fs.readFileSync(cliPath, 'utf8');
        expect(cliSrc).toContain('starter-tailwind');
        expect(cliSrc).toContain('starter-react');
        expect(cliSrc).toContain("'tailwind': 'starter-tailwind'");
        expect(cliSrc).toContain("'react': 'starter-react'");
    });
});
