import { describe, expect, test } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

describe('React Interoperability Layer', () => {
    const reactCompPath = path.resolve(process.cwd(), 'components/react.js');
    let reactSrc;

    test('components/react.js should exist', () => {
        expect(fs.existsSync(reactCompPath)).toBe(true);
        reactSrc = fs.readFileSync(reactCompPath, 'utf8');
    });

    test('should register as af-react custom element', () => {
        expect(reactSrc).toContain("registerComponent('af-react'");
    });

    test('should extend AfriCodeComponent', () => {
        expect(reactSrc).toContain('extends AfriCodeComponent');
    });

    test('should have mount method using createRoot', () => {
        expect(reactSrc).toContain('async mount(Component');
        expect(reactSrc).toContain('createRoot');
    });

    test('should have update method for re-rendering with new props', () => {
        expect(reactSrc).toContain('async update(nextProps');
    });

    test('should clean up in disconnectedCallback', () => {
        expect(reactSrc).toContain('disconnectedCallback');
        expect(reactSrc).toContain('this._unmount()');
    });

    test('should use dynamic imports for react/react-dom', () => {
        expect(reactSrc).toContain("import('react')");
        expect(reactSrc).toContain("import('react-dom/client')");
    });
});

describe('React State Bridge Hook', () => {
    const hookPath = path.resolve(process.cwd(), 'adapters/useAfriCodeStore.js');
    let hookSrc;

    test('adapters/useAfriCodeStore.js should exist', () => {
        expect(fs.existsSync(hookPath)).toBe(true);
        hookSrc = fs.readFileSync(hookPath, 'utf8');
    });

    test('should export useAfriCodeStore function', () => {
        expect(hookSrc).toContain('export function useAfriCodeStore');
    });

    test('should import subscribe from core/state', () => {
        expect(hookSrc).toContain("from '../core/state.js'");
    });

    test('should use React useState and useEffect', () => {
        expect(hookSrc).toContain('useState');
        expect(hookSrc).toContain('useEffect');
    });

    test('should support optional selector', () => {
        expect(hookSrc).toContain('selector');
    });
});

describe('React Starter Template', () => {
    const templateDir = path.resolve(process.cwd(), 'templates/starter-react');

    test('starter-react template directory should exist', () => {
        expect(fs.existsSync(templateDir)).toBe(true);
    });

    test('package.json should include react and react-dom', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(templateDir, 'package.json'), 'utf8'));
        expect(pkg.dependencies.react).toBeDefined();
        expect(pkg.dependencies['react-dom']).toBeDefined();
    });

    test('index page should reference af-react component', () => {
        const indexPath = path.join(templateDir, 'src/pages/index.js');
        const src = fs.readFileSync(indexPath, 'utf8');
        expect(src).toContain('af-react');
    });
});
