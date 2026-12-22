/**
 * Side-effect import for CLI entry points: exit with a clear message when not
 * running on Bun, and warn when Bun is older than the supported minimum.
 * Import it before anything that touches Bun APIs.
 */
import { checkRuntime } from './runtime.js';

const runtime = checkRuntime();
if (!runtime.ok) {
  console.error(`\n${runtime.message}\n`);
  process.exit(1);
}
if (runtime.message) {
  console.warn(`\n⚠ ${runtime.message}\n`);
}
