/**
 * `africode migrate`: apply the project's pending migrations to the same
 * database the application uses (see core/database.js for which file).
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { closeDatabase, configureDatabase, getDatabase, resolveDatabasePath } from '../database.js';
import {
  applyMigration,
  ensureMigrationsTable,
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
