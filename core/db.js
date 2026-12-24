/**
 * AfriCode Database Engine
 * Type-safe SQLite ORM with migrations and schema management
 *
 * URL fields (avatar_url, repository_url, demo_url) are validated strictly:
 * - Valid URL → accepted
 * - null → accepted (nullable columns)
 * - "" (empty string) → rejected with error
 */
import { buildAssignments, getDatabase, runInTransaction } from './database.js';
import { InvalidUrlError } from './errors.js';

// The connection each schema was last set up on, so that a reopened database
// is set up again.
let baseReady = null;
let accountsReady = null;
let catalogReady = null;

/** The shared connection, with the users and sessions tables in place. */
function connect() {
  const db = getDatabase();
  if (baseReady !== db) {
    db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                full_name TEXT,
                avatar_url TEXT,
                bio TEXT,
                theme TEXT DEFAULT 'africanity',
                language TEXT DEFAULT 'en',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
    db.run(`
            CREATE TABLE IF NOT EXISTS sessions (
                id TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                expires_at DATETIME NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
    baseReady = db;
  }
  return db;
}

/**
 * User and Session need columns that a project's own migration may not have
 * created (migrations/001_initial_schema.sql has only email and password_hash).
 * Add the missing ones; existing columns and rows are left alone.
 */
function ensureAccounts() {
  const db = connect();
  if (accountsReady === db) {
    return;
  }
  const addMissing = (table, columns) => {
    const existing = new Set(
      db
        .query(`PRAGMA table_info(${table})`)
        .all()
        .map((c) => c.name)
    );
    for (const [name, type] of Object.entries(columns)) {
      if (!existing.has(name)) {
        db.run(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
      }
    }
    return !existing.has('username');
  };
  runInTransaction(db, () => {
    const usernameAdded = addMissing('users', {
      username: 'TEXT',
      full_name: 'TEXT',
      avatar_url: 'TEXT',
      bio: 'TEXT',
      theme: "TEXT DEFAULT 'africanity'",
      language: "TEXT DEFAULT 'en'",
      created_at: 'DATETIME',
      updated_at: 'DATETIME',
    });
    addMissing('sessions', { created_at: 'DATETIME' });
    if (usernameAdded) {
      db.run('CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users(username)');
    }
  });
  accountsReady = db;
}

/** Set up the users table for core/server/auth. */
export { ensureAccounts as prepareAccounts };

/**
 * Tables for the Project and Component models. Created only when those models
 * are used, so an application can have its own `projects` or `components`.
 */
function ensureCatalog() {
  ensureAccounts();
  const db = connect();
  if (catalogReady === db) {
    return;
  }
  db.run(`
        CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            owner_id INTEGER NOT NULL,
            is_public BOOLEAN DEFAULT 0,
            repository_url TEXT,
            demo_url TEXT,
            tags TEXT, -- JSON array
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (owner_id) REFERENCES users(id)
        )
    `);
  db.run(`
        CREATE TABLE IF NOT EXISTS components (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            code TEXT NOT NULL,
            author_id INTEGER NOT NULL,
            category TEXT,
            tags TEXT, -- JSON array
            is_public BOOLEAN DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (author_id) REFERENCES users(id)
        )
    `);
  catalogReady = db;
}

/** Wrap a model so its tables exist before any operation runs. */
function withSchema(ensure, model) {
  return Object.fromEntries(
    Object.entries(model).map(([name, fn]) => [
      name,
      (...args) => {
        ensure();
        return fn(...args);
      },
    ])
  );
}

/**
 * Validate URL fields strictly.
 * Rejects empty strings, accepts valid URLs and null.
 * Uses standardized InvalidUrlError for consistent error format.
 *
 * @param {Object} data - The data object to validate
 * @param {string[]} urlFields - Field names that should be validated as URLs
 * @throws {InvalidUrlError} If any URL field contains an empty string or invalid URL
 */
function validateUrlFields(data, urlFields) {
  for (const field of urlFields) {
    if (!(field in data)) {
      continue;
    }

    const value = data[field];

    // null is allowed (nullable columns)
    if (value === null || value === undefined) {
      continue;
    }

    // Empty string is strictly rejected
    if (value === '') {
      throw new InvalidUrlError(field, value);
    }

    // Must be a valid URL
    try {
      new URL(value);
    } catch {
      throw new InvalidUrlError(field, value);
    }
  }
}

/**
 * User Model Operations
 */
export const User = withSchema(ensureAccounts, {
  create: (userData) => {
    const { email, username, password_hash, full_name } = userData;
    const result = run(
      `
            INSERT INTO users (email, username, password_hash, full_name)
            VALUES (?, ?, ?, ?)
        `,
      [email, username, password_hash, full_name]
    );
    return result.lastInsertRowid;
  },

  findById: (id) => get('SELECT * FROM users WHERE id = ?', [id]),

  findByEmail: (email) => get('SELECT * FROM users WHERE email = ?', [email]),

  findByUsername: (username) => get('SELECT * FROM users WHERE username = ?', [username]),

  update: (id, updates) => {
    // Validate URL fields strictly: no empty strings, only valid URLs or null
    validateUrlFields(updates, ['avatar_url']);

    const { clause, values } = buildAssignments(updates);
    const touch = 'updated_at' in updates ? '' : ', updated_at = CURRENT_TIMESTAMP';
    return run(`UPDATE users SET ${clause}${touch} WHERE id = ?`, [...values, id]);
  },
});

/**
 * Project Model Operations
 */
export const Project = withSchema(ensureCatalog, {
  create: (projectData) => {
    // Validate URL fields strictly: no empty strings, only valid URLs or null
    validateUrlFields(projectData, ['repository_url', 'demo_url']);

    const { name, description, owner_id, repository_url, demo_url, tags } = projectData;
    const result = run(
      `
            INSERT INTO projects (name, description, owner_id, repository_url, demo_url, tags)
            VALUES (?, ?, ?, ?, ?, ?)
        `,
      [
        name,
        description,
        owner_id,
        repository_url || null,
        demo_url || null,
        JSON.stringify(tags || []),
      ]
    );
    return result.lastInsertRowid;
  },

  findByUser: (userId, limit = 50) =>
    query(
      `
        SELECT p.*, u.username as owner_username
        FROM projects p
        JOIN users u ON p.owner_id = u.id
        WHERE p.owner_id = ? OR p.is_public = 1
        ORDER BY p.created_at DESC
        LIMIT ?
    `,
      [userId, limit]
    ),

  findById: (id) =>
    get(
      `
        SELECT p.*, u.username as owner_username
        FROM projects p
        JOIN users u ON p.owner_id = u.id
        WHERE p.id = ?
    `,
      [id]
    ),
});

/**
 * Component Model Operations
 */
export const Component = withSchema(ensureCatalog, {
  create: (componentData) => {
    const { name, code, author_id, category, tags } = componentData;
    const result = run(
      `
            INSERT INTO components (name, code, author_id, category, tags)
            VALUES (?, ?, ?, ?, ?)
        `,
      [name, code, author_id, category, JSON.stringify(tags || [])]
    );
    return result.lastInsertRowid;
  },

  findPublic: (limit = 100) =>
    query(
      `
        SELECT c.*, u.username as author_username
        FROM components c
        JOIN users u ON c.author_id = u.id
        WHERE c.is_public = 1
        ORDER BY c.created_at DESC
        LIMIT ?
    `,
      [limit]
    ),

  findById: (id) =>
    get(
      `
        SELECT c.*, u.username as author_username
        FROM components c
        JOIN users u ON c.author_id = u.id
        WHERE c.id = ?
    `,
      [id]
    ),
});

/**
 * Session Model Operations
 */
export const Session = withSchema(ensureAccounts, {
  create: (sessionData) => {
    const { id, user_id, expires_at } = sessionData;
    return run(
      `
            INSERT INTO sessions (id, user_id, expires_at)
            VALUES (?, ?, ?)
        `,
      [id, user_id, expires_at]
    );
  },

  findById: (id) =>
    get(
      `
        SELECT s.*, u.username, u.email
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.id = ? AND julianday(s.expires_at) > julianday('now')
    `,
      [id]
    ),

  update: (id, updates) => {
    const { clause, values } = buildAssignments(updates);
    return run(`UPDATE sessions SET ${clause} WHERE id = ?`, [...values, id]);
  },

  delete: (id) => run('DELETE FROM sessions WHERE id = ?', [id]),

  cleanup: () => run("DELETE FROM sessions WHERE julianday(expires_at) <= julianday('now')"),
});

/**
 * Execute a query and return all results
 * @param {string} sql - SQL query
 * @param {Array} params - Binding parameters
 * @returns {Array} Array of row objects
 */
export function query(sql, params = []) {
  return connect()
    .query(sql)
    .all(...params);
}

/**
 * Execute a query and return a single result
 * @param {string} sql - SQL query
 * @param {Array} params - Binding parameters
 * @returns {Object} Single row object
 */
export function get(sql, params = []) {
  return connect()
    .query(sql)
    .get(...params);
}

/**
 * Run a command (INSERT, UPDATE, DELETE)
 * @param {string} sql - SQL command
 * @param {Array} params - Binding parameters
 * @returns {Object} Result info (changes, lastInsertRowid)
 */
export function run(sql, params = []) {
  return connect()
    .query(sql)
    .run(...params);
}

/**
 * Run several writes as one unit: all of them are saved, or none are.
 *
 *   transaction(() => {
 *     run('INSERT INTO orders (item_id) VALUES (?)', [itemId]);
 *     run('UPDATE stock SET qty = qty - 1 WHERE id = ?', [itemId]);
 *   });
 *
 * @template T
 * @param {() => T} fn - Synchronous function; throwing rolls everything back
 * @returns {T} What `fn` returned
 */
export function transaction(fn) {
  return runInTransaction(connect(), fn);
}

export default {
  query,
  get,
  run,
  transaction,
  User,
  Project,
  Component,
  Session,
  get native() {
    return connect();
  },
};
