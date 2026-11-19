import { describe, it, expect } from 'bun:test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '..', '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const dtsSource = readFileSync(join(root, 'core', 'sdk.d.ts'), 'utf8');

/**
 * Names declared as runtime values in sdk.d.ts. `interface` and `type` are
 * type-only, so they are deliberately excluded — they have no runtime export
 * to match against.
 */
function declaredRuntimeExports(source) {
  const names = new Set();
  const re = /^export\s+(?:declare\s+)?(function|const|class|let|var)\s+([A-Za-z_$][\w$]*)/gm;
  for (const m of source.matchAll(re)) {
    names.add(m[2]);
  }
  return names;
}

describe('TypeScript declarations', () => {
  it('package.json types field points at an existing .d.ts', () => {
    expect(pkg.types).toBeDefined();
    expect(pkg.types).toMatch(/\.d\.ts$/);
    expect(existsSync(join(root, pkg.types))).toBe(true);
  });

  it('the root exports condition advertises the same declaration file', () => {
    const root_ = pkg.exports?.['.'];
    expect(typeof root_).toBe('object');
    expect(root_.types).toMatch(/\.d\.ts$/);
    expect(existsSync(join(root, root_.types))).toBe(true);
    // The declared types must match the top-level field, or tooling
    // disagrees about which file is authoritative.
    expect(root_.types.replace(/^\.\//, '')).toBe(pkg.types.replace(/^\.\//, ''));
  });

  it('declares every runtime export of core/sdk.js', async () => {
    const mod = await import('../../core/sdk.js');
    const runtime = Object.keys(mod).filter((k) => k !== 'default');
    const declared = declaredRuntimeExports(dtsSource);

    const undeclared = runtime.filter((n) => !declared.has(n));
    expect(undeclared).toEqual([]);
  });

  it('declares no export that does not exist at runtime', async () => {
    const mod = await import('../../core/sdk.js');
    const runtime = new Set(Object.keys(mod));
    const declared = [...declaredRuntimeExports(dtsSource)];

    // A declaration with no runtime counterpart is a phantom: TypeScript
    // accepts the import and it is undefined at run time.
    const phantoms = declared.filter((n) => !runtime.has(n));
    expect(phantoms).toEqual([]);
  });

  it('every shipped .d.ts parses as TypeScript', async () => {
    // The original defect was `fadeIn: animation config;` — placeholder
    // prose where a type belonged, which made the whole file unparseable,
    // so every TypeScript consumer of the package saw a wall of errors.
    const ts = (await import('typescript')).default;
    const files = [
      'core/sdk.d.ts',
      'core/html.d.ts',
      'core/state.d.ts',
      'core/store.d.ts',
      'core/patterns.d.ts',
      'core/validation.d.ts',
      'components/base.d.ts',
    ];

    const broken = [];
    for (const rel of files) {
      const source = readFileSync(join(root, rel), 'utf8');
      const sourceFile = ts.createSourceFile(rel, source, ts.ScriptTarget.ES2022, true);
      // parseDiagnostics holds syntax errors found while parsing. A valid
      // declaration file yields none.
      const syntactic = sourceFile.parseDiagnostics || [];
      if (syntactic.length > 0) {
        const first = syntactic[0];
        const { line } = sourceFile.getLineAndCharacterOfPosition(first.start);
        broken.push(
          `${rel}:${line + 1} ${ts.flattenDiagnosticMessageText(first.messageText, ' ')}`
        );
      }
    }

    expect(broken).toEqual([]);
  });
});
