/**
 * Runtime identity and checks for the AfriCode CLI.
 *
 * AfriCode runs on Bun: the server is Bun.serve, the database is bun:sqlite,
 * files go through Bun.file and tests through bun test. This module is imported
 * first by the CLI entry points so that running them under Node fails with a
 * clear message instead of a stack trace from a missing Bun API.
 */
import pkg from '../../package.json' with { type: 'json' };

export const FRAMEWORK_VERSION = pkg.version;
export const MIN_BUN_VERSION = (pkg.engines?.bun || '>=1.3.12').replace(/^[^\d]*/, '');

/** Compare dotted numeric versions: -1, 0 or 1. Pre-release suffixes are ignored. */
export function compareVersions(a, b) {
  const pa = String(a).split(/[.+-]/).slice(0, 3).map(Number);
  const pb = String(b).split(/[.+-]/).slice(0, 3).map(Number);
  for (let i = 0; i < 3; i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}

/**
 * Describe the runtime: { ok, bun, message }.
 * `bunVersion` is injectable for tests; null means "not running on Bun".
 */
export function checkRuntime(bunVersion = globalThis.Bun?.version ?? null) {
  if (!bunVersion) {
    return {
      ok: false,
      bun: null,
      message:
        `AfriCode requires Bun ${MIN_BUN_VERSION} or newer, and this looks like Node.js.\n` +
        '  Install Bun:  curl -fsSL https://bun.sh/install | bash\n' +
        '  Then run:     bunx africode <command>   (or: bun run ./bin/africode.js <command>)',
    };
  }
  if (compareVersions(bunVersion, MIN_BUN_VERSION) < 0) {
    return {
      ok: true,
      bun: bunVersion,
      message: `AfriCode ${FRAMEWORK_VERSION} is tested on Bun ${MIN_BUN_VERSION}+; you have Bun ${bunVersion}. Run \`bun upgrade\`.`,
    };
  }
  return { ok: true, bun: bunVersion, message: null };
}

export function versionLine(bunVersion = globalThis.Bun?.version) {
  return `AfriCode ${FRAMEWORK_VERSION} · Bun ${bunVersion ?? 'not detected'}`;
}
