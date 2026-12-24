/**
 * SQL migrations, shared by `africode migrate` and MigrationRunner.
 *
 * Each .sql file in the project's migrations/ folder runs once, in name order,
 * in its own transaction together with the row that records it.
 *
 * @module core/migrations
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { runInTransaction } from './database.js';

export function ensureMigrationsTable(db) {
  db.run(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export function appliedMigrations(db) {
  return db
    .query('SELECT name FROM _migrations ORDER BY id')
    .all()
    .map((row) => row.name);
}

export function pendingMigrations(db, directory) {
  if (!existsSync(directory)) {
    return [];
  }
  const applied = new Set(appliedMigrations(db));
  return readdirSync(directory)
    .filter((file) => file.endsWith('.sql') && !applied.has(file))
    .sort();
}

export function readMigration(directory, file) {
  return readFileSync(join(directory, file), 'utf8');
}

/**
 * Apply one migration atomically. Foreign keys are off while it runs, as
 * SQLite requires for rebuilding a table, and checked before it is saved.
 */
export function applyMigration(db, name, sql) {
  const violations = () => db.query('PRAGMA foreign_key_check').all().length;
  const enforced = db.query('PRAGMA foreign_keys').get().foreign_keys;
  db.run('PRAGMA foreign_keys = OFF');
  try {
    runInTransaction(db, () => {
      const before = violations();
      if (sql?.trim()) {
        db.run(sql);
      }
      if (violations() > before) {
        throw new Error('it leaves rows that reference missing records');
      }
      db.query('INSERT INTO _migrations (name) VALUES (?)').run(name);
    });
  } finally {
    db.run(`PRAGMA foreign_keys = ${enforced ? 'ON' : 'OFF'}`);
  }
}
