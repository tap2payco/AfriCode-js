/**
 * AfriCode database connection: one SQLite file per project.
 *
 * Everything that touches the built-in database (core/db.js, the auth
 * endpoints, the ORM and `africode migrate`) opens it through this module, so
 * they all see the same file, with the same safety settings.
 *
 * Which file, first match wins:
 *   1. DB_FILE
 *   2. database.connection.filename (or database.path) in africode.config.js
 *   3. ./africode.sqlite
 * Relative paths are resolved against the project directory.
 *
 * @module core/database
 */
import { Database } from 'bun:sqlite';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { DatabaseError } from './errors.js';

export const DEFAULT_DB_FILE = 'africode.sqlite';

// Up to 6.0.1 accounts were stored here, inside the installed package.
const LEGACY_PACKAGE_DB = fileURLToPath(new URL('../afriCode.db', import.meta.url));

let configured = { filename: null, root: null, url: null, max: undefined };
// Set while an async transaction (core/sql.js) is open on the shared connection
let asyncTransaction = null;
let shared = null;

/**
 * Record the database settings from africode.config.js. Ignored once the
 * connection is open, and for a non-SQLite `client`.
 */
export function configureDatabase(databaseConfig, { root = process.cwd() } = {}) {
  const client = databaseConfig?.client;
  const usable = !client || /^(bun:?)?sqlite3?$/i.test(client);
  const url = databaseConfig?.url || null;
  const filename = usable ? databaseConfig?.connection?.filename || databaseConfig?.path : null;
  configured = { filename: filename || null, root, url, max: databaseConfig?.max };
}

/**
 * The PostgreSQL URL this project uses, or null when it uses a SQLite file.
 * DATABASE_URL wins over `database.url` in the config.
 */
export function databaseUrl() {
  const url = process.env.DATABASE_URL || configured.url;
  return url && !/^(sqlite|file):/i.test(url) ? url : null;
}

export function poolOptions() {
  return configured.max ? { max: configured.max } : {};
}

/** Called by core/sql.js around an async transaction on the shared connection. */
export function enterAsyncTransaction(storage) {
  asyncTransaction = storage;
  return () => {
    asyncTransaction = null;
  };
}

export function resolveDatabasePath() {
  const fromUrl = (process.env.DATABASE_URL || configured.url || '').match(
    /^(?:sqlite|file):(?:\/\/)?(.+)$/i
  )?.[1];
  const file = fromUrl || process.env.DB_FILE || configured.filename || DEFAULT_DB_FILE;
  return file === ':memory:' ? file : resolve(configured.root || process.cwd(), file);
}

/**
 * Open a SQLite database with AfriCode's settings: foreign keys enforced, WAL,
 * and a 5 second wait for locks instead of an immediate SQLITE_BUSY.
 */
export function openDatabase(path) {
  if (path !== ':memory:') {
    mkdirSync(dirname(resolve(path)), { recursive: true });
  }
  const db = new Database(path, { create: true });
  db.run('PRAGMA busy_timeout = 5000');
  db.run('PRAGMA journal_mode = WAL');
  db.run('PRAGMA foreign_keys = ON');
  return db;
}

/** The project's shared connection, opened on first use. */
export function getDatabase() {
  if (databaseUrl()) {
    throw new DatabaseError(
      'This project uses PostgreSQL, which core/db.js cannot reach. Use database() from core/sql.js',
      'CONNECT'
    );
  }
  const caller = asyncTransaction?.getStore();
  if (asyncTransaction && (!caller || caller.closed)) {
    throw new DatabaseError(
      'Another request has a transaction open on this connection. Use database() from core/sql.js, which waits for it',
      'TRANSACTION'
    );
  }
  if (!shared) {
    const path = resolveDatabasePath();
    if (path !== ':memory:' && !existsSync(path) && existsSync(LEGACY_PACKAGE_DB)) {
      console.warn(
        `[AfriCode] The database is now ${path}. An older one exists at ${LEGACY_PACKAGE_DB}; ` +
          'stop the app and copy it to the new path to keep its accounts.'
      );
    }
    shared = openDatabase(path);
  }
  return shared;
}

/** Close the shared connection. The next use opens it again. */
export function closeDatabase() {
  shared?.close();
  shared = null;
}

/**
 * Run `fn` in a transaction: everything it writes is saved, or, if it throws,
 * nothing is. Nested calls become savepoints.
 *
 * `fn` must be synchronous. SQLite calls here never need `await`, and an async
 * function would let other requests write inside this transaction, so one is
 * rejected and rolled back.
 *
 * @template T
 * @param {Database} db
 * @param {(db: Database) => T} fn
 * @returns {T}
 */
export function runInTransaction(db, fn) {
  if (fn.constructor?.name === 'AsyncFunction') {
    throw new DatabaseError('Transaction callbacks must be synchronous', 'TRANSACTION');
  }
  const wrapped = db.transaction(() => {
    const result = fn(db);
    if (typeof result?.then === 'function') {
      Promise.resolve(result).catch(() => {});
      throw new DatabaseError('Transaction callbacks must be synchronous', 'TRANSACTION');
    }
    return result;
  });
  // IMMEDIATE takes the write lock up front, so a read-then-write (check stock,
  // then decrement it) cannot be overtaken by another process.
  return db.inTransaction ? wrapped() : wrapped.immediate();
}

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

/**
 * Validate and quote a column or table name. Names cannot be bound as
 * parameters, so anything that is not a plain identifier is refused.
 */
export function quoteIdentifier(name) {
  if (typeof name !== 'string' || !IDENTIFIER.test(name)) {
    throw new DatabaseError(`Invalid column or table name: ${JSON.stringify(name)}`, 'IDENTIFIER');
  }
  return `"${name}"`;
}

/** Build `"a" = ?, "b" = ?` and its values from an object of updates. */
export function buildAssignments(updates) {
  const fields = Object.keys(updates);
  if (fields.length === 0) {
    throw new DatabaseError('No fields to update', 'UPDATE');
  }
  return {
    clause: fields.map((field) => `${quoteIdentifier(field)} = ?`).join(', '),
    values: Object.values(updates),
  };
}
