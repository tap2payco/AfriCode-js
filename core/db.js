/**
 * AfriCode Database Engine
 * A lightweight wrapper around Bun's native SQLite driver.
 * Zero dependencies. Blazing fast.
 */
import { Database } from "bun:sqlite";

// Automatically creates/opens 'data.db' in the project root
const db = new Database("data.db", { create: true });

// Enable WAL mode for better concurrency
db.query("PRAGMA journal_mode = WAL;").run();

/**
 * Execute a query and return all results
 * @param {string} sql - SQL query
 * @param {Array} params - Binding parameters
 * @returns {Array} Array of row objects
 */
export function query(sql, params = []) {
    return db.query(sql).all(...params);
}

/**
 * Execute a query and return a single result
 * @param {string} sql - SQL query
 * @param {Array} params - Binding parameters
 * @returns {Object} Single row object
 */
export function get(sql, params = []) {
    return db.query(sql).get(...params);
}

/**
 * Run a command (INSERT, UPDATE, DELETE)
 * @param {string} sql - SQL command
 * @param {Array} params - Binding parameters
 * @returns {Object} Result info (changes, lastInsertRowid)
 */
export function run(sql, params = []) {
    return db.query(sql).run(...params);
}

export default { query, get, run, native: db };
