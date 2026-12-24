/**
 * `africode migrate`: apply the project's pending migrations to the same
 * database the application uses: PostgreSQL when DATABASE_URL is set, otherwise
 * the project's SQLite file (see core/database.js for which one).
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import {
  closeDatabase,
  configureDatabase,
  databaseUrl,
  getDatabase,
  resolveDatabasePath,
} from '../database.js';
import {
  applyMigration,
  ensureMigrationsTable,
  migratePostgres,
  pendingMigrations,
  readMigration,
} from '../migrations.js';

export async function runMigrations({ cwd = process.cwd() } = {}) {
  console.log('▶ Starting Database Migrations...');

  const configPath = join(cwd, 'africode.config.js');
  if (existsSync(configPath)) {
    const projectConfig = await import(pathToFileURL(configPath).href);
    configureDatabase((projectConfig.default || projectConfig.config)?.database, { root: cwd });
  }

  const directory = join(cwd, 'migrations');
  if (!existsSync(directory)) {
    console.log('⚠ No `migrations` directory found. Skipping.');
    return;
  }

  if (databaseUrl()) {
    await runPostgres(directory);
    return;
  }

  console.log(`  Database: ${resolveDatabasePath()}`);
  const legacy = join(cwd, 'africode.sqlite');
  if (
    existsSync(legacy) &&
    resolveDatabasePath() !== legacy &&
    !existsSync(resolveDatabasePath())
  ) {
    console.warn(
      `⚠ Earlier versions migrated ${legacy}. Copy it to the path above first if it holds your data.`
    );
  }

  const db = getDatabase();
  try {
    ensureMigrationsTable(db);
    const pending = pendingMigrations(db, directory);
    for (const file of pending) {
      console.log(`... Applying: ${file}`);
      try {
        applyMigration(db, file, readMigration(directory, file));
      } catch (err) {
        console.error(`✗ Failed to apply ${file}:`, err.message);
        process.exit(1); // Stop on error
      }
      console.log(`✓ Applied: ${file}`);
    }
    console.log(
      pending.length === 0
        ? '✓ Database is up to date.'
        : `✓ Successfully applied ${pending.length} migrations.`
    );
  } finally {
    closeDatabase();
  }
}

async function runPostgres(directory) {
  const { closeConnections, database } = await import('../sql.js');
  const { host, pathname } = new URL(databaseUrl()); // never print the password
  console.log(`  Database: PostgreSQL ${host}${pathname}`);
  let current = null;
  try {
    const applied = await migratePostgres(database(), directory, {
      onStart: (file) => {
        current = file;
        console.log(`... Applying: ${file}`);
      },
      onDone: (file) => console.log(`✓ Applied: ${file}`),
    });
    console.log(
      applied.length === 0
        ? '✓ Database is up to date.'
        : `✓ Successfully applied ${applied.length} migrations.`
    );
  } catch (err) {
    console.error(current ? `✗ Failed to apply ${current}:` : '✗ Could not migrate:', err.message);
    process.exitCode = 1;
  } finally {
    await closeConnections();
  }
}
