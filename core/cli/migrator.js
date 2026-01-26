/**
 * AfriCode Migration Engine
 * 
 * Scans `migrations/` folder for .sql files and executes them.
 * Tracks applied migrations in `_migrations` table.
 */

import { Database } from "bun:sqlite";
import fs from "fs";
import path from "path";

export async function runMigrations() {
    console.log("▶ Starting Database Migrations...");

    // Connect to DB (or create)
    const db = new Database("africode.sqlite");

    // 1. Create Migration Table
    db.run(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE,
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Scan Directory
    const migrationDir = path.join(process.cwd(), "migrations");
    if (!fs.existsSync(migrationDir)) {
        console.log("⚠ No `migrations` directory found. Skipping.");
        return;
    }

    const files = fs.readdirSync(migrationDir)
        .filter(f => f.endsWith('.sql'))
        .sort(); // Run in order (001_..., 002_...)

    let appliedCount = 0;

    for (const file of files) {
        // Check if applied
        const exists = db.query("SELECT id FROM _migrations WHERE name = ?").get(file);
        if (exists) {
            continue; // Skip
        }

        // Execute
        console.log(`... Applying: ${file}`);
        const sql = fs.readFileSync(path.join(migrationDir, file), "utf-8");

        try {
            // Run transaction
            const transaction = db.transaction(() => {
                db.run(sql);
                db.run("INSERT INTO _migrations (name) VALUES (?)", [file]);
            });
            transaction();
            console.log(`✓ Applied: ${file}`);
            appliedCount++;
        } catch (err) {
            console.error(`✗ Failed to apply ${file}:`, err.message);
            process.exit(1); // Stop on error
        }
    }

    if (appliedCount === 0) {
        console.log("✓ Database is up to date.");
    } else {
        console.log(`✓ Successfully applied ${appliedCount} migrations.`);
    }
}
