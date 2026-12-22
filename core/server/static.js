/**
 * AfriCode — project asset resolution
 *
 * One lookup order for browser assets, shared by `africode dev` and
 * `africode start` so a page that loads in development loads in production:
 *
 *   1. the project root          /styles/main.css → ./styles/main.css
 *   2. src/, for scaffolded apps  /styles/main.css → ./src/styles/main.css
 *   3. node_modules, for import maps
 *   4. the framework package, for linked projects (core/, components/, styles/, dist/)
 *
 * Every candidate passes isServableStaticPath first, so .env files, databases,
 * keys and server code are never read.
 *
 * @module core/server/static
 */

import { existsSync } from 'node:fs';
import * as nodePath from 'node:path';
import { fileURLToPath } from 'node:url';
import { isServableStaticPath, resolveWithin } from './static-guard.js';

export const FRAMEWORK_ROOT = nodePath.resolve(
  nodePath.dirname(fileURLToPath(import.meta.url)),
  '../..'
);

/** Framework directories a linked project may load in the browser. */
export const FRAMEWORK_PUBLIC_DIRS = ['/core/', '/components/', '/styles/', '/dist/'];

async function existing(path) {
  if (!path) {
    return null;
  }
  const file = Bun.file(path);
  return (await file.exists()) ? file : null;
}

/**
 * Find the file a browser asset path refers to.
 *
 * @param {string} pathname - URL pathname
 * @param {{ projectRoot: string, frameworkRoot?: string }} options
 * @returns {Promise<{ file: import('bun').BunFile, source: 'project' | 'src' | 'node_modules' | 'framework' } | null>}
 */
export async function resolveProjectAsset(pathname, options) {
  const { projectRoot, frameworkRoot = FRAMEWORK_ROOT } = options;

  if (pathname.startsWith('/node_modules/')) {
    const rest = pathname.slice('/node_modules'.length);
    const file =
      isServableStaticPath(rest) &&
      (await existing(resolveWithin(nodePath.join(projectRoot, 'node_modules'), rest)));
    return file ? { file, source: 'node_modules' } : null;
  }

  if (!isServableStaticPath(pathname)) {
    return null;
  }

  const rootFile = await existing(resolveWithin(projectRoot, pathname));
  if (rootFile) {
    return { file: rootFile, source: 'project' };
  }

  const srcDir = nodePath.join(projectRoot, 'src');
  if (existsSync(srcDir)) {
    const srcFile = await existing(resolveWithin(srcDir, pathname));
    if (srcFile) {
      return { file: srcFile, source: 'src' };
    }
  }

  if (FRAMEWORK_PUBLIC_DIRS.some((dir) => pathname.startsWith(dir))) {
    const frameworkFile = await existing(resolveWithin(frameworkRoot, pathname));
    if (frameworkFile) {
      return { file: frameworkFile, source: 'framework' };
    }
  }

  return null;
}
