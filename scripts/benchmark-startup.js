#!/usr/bin/env bun
/**
 * Measure AfriCode's startup cost.
 *
 * The README used to claim "<5ms startup" with no way to check it. This script
 * is the check. It reports two numbers, because they answer different
 * questions:
 *
 *   sdk-import   How long `import '@africode/core'` takes in a cold process.
 *                This is the framework's own load cost: parsing the SDK,
 *                building validators, wiring the component map.
 *
 *   server-ready Process launch to the first successful HTTP response from a
 *                scaffolded app. This is what a developer actually waits for,
 *                and it includes Bun's own boot plus route discovery.
 *
 * Each sample runs in a fresh process, since a warm module cache makes the
 * second import of anything look instant.
 *
 * Usage: bun run scripts/benchmark-startup.js [--samples N] [--json]
 */

import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const samples = Number(args[args.indexOf('--samples') + 1]) || 7;
const asJson = args.includes('--json');
const repoRoot = resolve(import.meta.dir, '..');

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return {
    samples: sorted.length,
    min: +sorted[0].toFixed(2),
    median: +(sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2).toFixed(2),
    max: +sorted[sorted.length - 1].toFixed(2),
  };
}

function run(cmd, cmdArgs, opts = {}) {
  return new Promise((done) => {
    const child = spawn(cmd, cmdArgs, { stdio: ['ignore', 'pipe', 'pipe'], ...opts });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.on('close', (code) => done({ code, out }));
  });
}

/** Cold `import` of the SDK, timed inside a fresh Bun process. */
async function measureSdkImport() {
  const dir = mkdtempSync(join(tmpdir(), 'africode-bench-'));
  const probe = join(dir, 'probe.js');
  writeFileSync(
    probe,
    `const t0 = performance.now();\n` +
      `await import(${JSON.stringify(join(repoRoot, 'core', 'sdk.js'))});\n` +
      `console.log(performance.now() - t0);\n`
  );

  const values = [];
  for (let i = 0; i < samples; i++) {
    const { out, code } = await run('bun', [probe]);
    if (code !== 0) {
      throw new Error('sdk import probe failed');
    }
    values.push(Number(out.trim()));
  }
  rmSync(dir, { recursive: true, force: true });
  return stats(values);
}

/** True when nothing answers on the port any more. */
async function portIsFree(port) {
  try {
    await fetch(`http://localhost:${port}/`);
    return false;
  } catch {
    return true;
  }
}

async function waitForFree(port, timeoutMs = 10_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await portIsFree(port)) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 50));
  }
  return false;
}

/**
 * Launch to first 200, against whatever app directory is given.
 *
 * `bun run` spawns the server as its own child, so killing the returned handle
 * leaves the server listening. A sample taken while a previous server is still
 * bound to the port answers immediately and reports a startup time of ~2ms
 * that measures nothing. The process is started in its own group, the whole
 * group is signalled, and the port is confirmed free before the next sample.
 */
async function measureServerReady(appDir, port = 3317) {
  if (!(await waitForFree(port))) {
    throw new Error(`port ${port} is already in use; stop that server first`);
  }

  const values = [];
  for (let i = 0; i < samples; i++) {
    const t0 = performance.now();
    const child = spawn('bun', ['run', './bin/africode.js', 'dev'], {
      cwd: appDir,
      env: { ...process.env, PORT: String(port) },
      stdio: 'ignore',
      detached: true,
    });

    let ready = false;
    const deadline = Date.now() + 30_000;
    while (!ready && Date.now() < deadline) {
      try {
        const res = await fetch(`http://localhost:${port}/`);
        if (res.ok) {
          ready = true;
        }
      } catch {
        // not listening yet
      }
    }
    const elapsed = performance.now() - t0;

    try {
      process.kill(-child.pid, 'SIGKILL');
    } catch {
      child.kill('SIGKILL');
    }

    if (!ready) {
      throw new Error('server never answered');
    }
    if (!(await waitForFree(port))) {
      throw new Error('server did not shut down; later samples would be invalid');
    }
    values.push(elapsed);
  }
  return stats(values);
}

const result = { runtime: `bun ${Bun.version}`, platform: process.platform };
result.sdkImportMs = await measureSdkImport();

const appDir = args[args.indexOf('--app') + 1];
if (args.includes('--app') && appDir) {
  result.serverReadyMs = await measureServerReady(resolve(appDir));
}

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`AfriCode startup  (${result.runtime}, ${result.platform})\n`);
  const row = (name, s) =>
    console.log(
      `  ${name.padEnd(14)} median ${String(s.median).padStart(7)} ms   ` +
        `(min ${s.min}, max ${s.max}, n=${s.samples})`
    );
  row('sdk-import', result.sdkImportMs);
  if (result.serverReadyMs) {
    row('server-ready', result.serverReadyMs);
  } else {
    console.log('\n  server-ready skipped. Pass --app <dir> with a scaffolded app to measure it.');
  }
}
