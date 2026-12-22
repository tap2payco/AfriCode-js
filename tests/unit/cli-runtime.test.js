import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import pkg from '../../package.json' with { type: 'json' };

import {
  checkRuntime,
  compareVersions,
  FRAMEWORK_VERSION,
  MIN_BUN_VERSION,
  versionLine,
} from '../../core/cli/runtime.js';

describe('CLI runtime identity', () => {
  it('declares Bun in engines and uses it as the minimum', () => {
    expect(pkg.engines.bun).toBe('>=1.3.12');
    expect(MIN_BUN_VERSION).toBe('1.3.12');
    expect(FRAMEWORK_VERSION).toBe(pkg.version);
  });

  it('compares versions numerically', () => {
    expect(compareVersions('1.3.12', '1.3.9')).toBe(1);
    expect(compareVersions('1.10.0', '1.9.9')).toBe(1);
    expect(compareVersions('1.3.12', '1.3.12')).toBe(0);
    expect(compareVersions('1.2.0', '1.3.12')).toBe(-1);
    expect(compareVersions('1.4.0-canary.1', '1.3.12')).toBe(1);
  });

  it('refuses to run without Bun and warns on an old Bun', () => {
    const node = checkRuntime(null);
    expect(node.ok).toBe(false);
    expect(node.message).toContain('https://bun.sh/install');

    const old = checkRuntime('1.2.0');
    expect(old.ok).toBe(true);
    expect(old.message).toContain('bun upgrade');

    expect(checkRuntime('1.4.0')).toEqual({ ok: true, bun: '1.4.0', message: null });
  });

  it('prints the framework and Bun versions', () => {
    expect(versionLine('1.4.0')).toBe(`AfriCode ${pkg.version} · Bun 1.4.0`);
    const out = spawnSync(process.execPath, ['bin/africode.js', '--version'], { encoding: 'utf8' });
    expect(out.status).toBe(0);
    expect(out.stdout.trim()).toBe(`AfriCode ${pkg.version} · Bun ${Bun.version}`);
  });

  it('every starter declares Bun in engines', async () => {
    for await (const file of new Bun.Glob('templates/*/package.json').scan('.')) {
      const starter = await Bun.file(file).json();
      expect(starter.engines?.bun, file).toBe('>=1.3.12');
    }
  });
});
