/**
 * AfriCode — static file guard
 *
 * The dev server serves assets straight from the project directory, which also
 * holds .env files, SQLite databases, keys and server-side source. This module
 * decides which request paths may be served from disk and resolves them without
 * letting a request escape the directory it is served from.
 */

import * as nodePath from 'node:path';

/** File types a browser legitimately requests as a static asset. */
const STATIC_EXTENSIONS = new Set([
  'html',
  'htm',
  'css',
  'js',
  'mjs',
  'map',
  'json',
  'webmanifest',
  'txt',
  'xml',
  'svg',
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  'avif',
  'ico',
  'bmp',
  'woff',
  'woff2',
  'ttf',
  'otf',
  'eot',
  'mp3',
  'mp4',
  'webm',
  'ogg',
  'wav',
  'pdf',
  'wasm',
]);

/** Top-level directories that hold server-only code or data. */
const BLOCKED_DIRS = new Set(['migrations', 'node_modules']);

/** Server-side files that carry configuration or secrets even with a static extension. */
const BLOCKED_FILE_PATTERNS = [
  /^africode\.config\.[cm]?[jt]s$/,
  /^server\.[cm]?[jt]s$/,
  /^bunfig\.toml$/,
  /^package(-lock)?\.json$/,
  /^tsconfig(\..+)?\.json$/,
  /^(bun\.lockb?|yarn\.lock|pnpm-lock\.yaml)$/,
];

export const STATIC_CONTENT_TYPES = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  map: 'application/json; charset=utf-8',
  json: 'application/json; charset=utf-8',
  webmanifest: 'application/manifest+json',
  txt: 'text/plain; charset=utf-8',
  xml: 'application/xml',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  ico: 'image/x-icon',
  bmp: 'image/bmp',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
  otf: 'font/otf',
  eot: 'application/vnd.ms-fontobject',
  mp3: 'audio/mpeg',
  mp4: 'video/mp4',
  webm: 'video/webm',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  pdf: 'application/pdf',
  wasm: 'application/wasm',
};

function extensionOf(name) {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/**
 * Whether a URL pathname may be served as a static file from a project.
 *
 * Refuses dotfiles and dot-directories (.env, .git), non-asset extensions
 * (.db, .pem, .key, .sql), server-only directories (migrations/, api/) and
 * config files, and anything that tries to climb out with `..`.
 *
 * @param {string} pathname - URL pathname, e.g. "/styles/main.css"
 * @returns {boolean}
 */
export function isServableStaticPath(pathname) {
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) {
    return false;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  if (decoded.includes('\0') || decoded.includes('\\')) {
    return false;
  }

  const segments = decoded.split('/').filter(Boolean);
  if (segments.length === 0) {
    return false;
  }

  for (const segment of segments) {
    if (segment.startsWith('.')) {
      return false;
    }
  }

  if (BLOCKED_DIRS.has(segments[0])) {
    return false;
  }
  // API handlers are server code: /pages/api/*, /src/pages/api/*
  const pagesIndex = segments.indexOf('pages');
  if (pagesIndex !== -1 && segments[pagesIndex + 1] === 'api') {
    return false;
  }

  const fileName = segments[segments.length - 1];
  if (BLOCKED_FILE_PATTERNS.some((re) => re.test(fileName))) {
    return false;
  }

  return STATIC_EXTENSIONS.has(extensionOf(fileName));
}

/**
 * Resolve a URL pathname to an absolute path inside `root`, or null if the
 * result would fall outside it.
 *
 * @param {string} root - Absolute directory to serve from
 * @param {string} pathname - URL pathname
 * @returns {string | null}
 */
export function resolveWithin(root, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const base = nodePath.resolve(root);
  const target = nodePath.resolve(base, '.' + nodePath.posix.normalize('/' + decoded));
  if (target !== base && !target.startsWith(base + nodePath.sep)) {
    return null;
  }
  return target;
}

/**
 * Content-Type for a path, defaulting to a safe binary type.
 * @param {string} pathname
 * @returns {string}
 */
export function contentTypeFor(pathname) {
  return STATIC_CONTENT_TYPES[extensionOf(pathname)] || 'application/octet-stream';
}
