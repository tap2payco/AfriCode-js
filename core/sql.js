/**
 * AfriCode SQL: one asynchronous API over SQLite and PostgreSQL.
 *
 *   import { database } from '@africode/core/core/sql.js';
 *   const db = database();
 *   await db.query('SELECT * FROM orders WHERE customer_id = ?', [id]);
 *   await db.transaction(async () => { ... });
 *
 * Values are always sent separately from the SQL text, as `?` parameters or
 * through the db.sql`...` template, so they cannot change the statement.
 *
 * @module core/sql
 */
import { AsyncLocalStorage } from 'node:async_hooks';

import {
  databaseUrl,
  enterAsyncTransaction,
  getDatabase,
  openDatabase,
  poolOptions,
  quoteIdentifier,
  runInTransaction,
} from './database.js';
import { QueryBuilder, RawSql } from './db-advanced.js';
import { DatabaseError } from './errors.js';

const PLAIN_NAME = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)?$/;

/**
 * Turn `?` placeholders into PostgreSQL's $1, $2... Question marks inside
 * strings, quoted names, comments and dollar-quoted bodies are left alone, and
 * `??` is a literal `?` (PostgreSQL's jsonb operators use it).
 */
export function toPostgresPlaceholders(text) {
  let out = '';
  let count = 0;
  let i = 0;
  const copyUntil = (end) => {
    out += text.slice(i, end);
    i = end;
  };
  while (i < text.length) {
    const char = text[i];
    const pair = text.slice(i, i + 2);
    if (char === "'" || char === '"') {
      const escapes =
        char === "'" && /(^|[^A-Za-z0-9_])[eE]$/.test(text.slice(Math.max(0, i - 2), i));
      let end = i + 1;
      while (end < text.length) {
        if (escapes && text[end] === '\\') {
          end += 2;
        } else if (text[end] === char && text[end + 1] === char) {
          end += 2;
        } else if (text[end] === char) {
          break;
        } else {
          end++;
        }
      }
      copyUntil(end + 1);
    } else if (pair === '--') {
      const end = text.indexOf('\n', i);
      copyUntil(end === -1 ? text.length : end);
    } else if (pair === '/*') {
      let depth = 1;
      let end = i + 2;
      while (end < text.length && depth > 0) {
        const next = text.slice(end, end + 2);
        depth += next === '/*' ? 1 : next === '*/' ? -1 : 0;
        end += next === '/*' || next === '*/' ? 2 : 1;
      }
      copyUntil(end);
    } else if (char === '$' && /^\$([A-Za-z_][A-Za-z0-9_]*)?\$/.test(text.slice(i))) {
      const [tag] = text.slice(i).match(/^\$([A-Za-z_][A-Za-z0-9_]*)?\$/);
      const end = text.indexOf(tag, i + tag.length);
      copyUntil(end === -1 ? text.length : end + tag.length);
    } else if (pair === '??') {
      out += '?';
      i += 2;
    } else if (char === '?') {
      out += `$${++count}`;
      i++;
    } else {
      out += char;
      i++;
    }
  }
  return out;
}

const converted = new Map();
function postgresText(text) {
  let result = converted.get(text);
  if (result === undefined) {
    result = toPostgresPlaceholders(text);
    if (converted.size >= 1000) {
      converted.clear();
    }
    converted.set(text, result);
  }
  return result;
}

function checkParams(params) {
  if (!Array.isArray(params)) {
    throw new DatabaseError('Query parameters must be an array', 'QUERY');
  }
  const missing = params.indexOf(undefined);
  if (missing !== -1) {
    // Usually a misspelt field. Binding it as NULL would hide the mistake.
    throw new DatabaseError(
      `Query parameter ${missing + 1} is undefined; use null for NULL`,
      'QUERY'
    );
  }
  return params;
}

/** True when an insert or update failed because the value already exists. */
export function isUniqueViolation(error) {
  return (
    error?.errno === '23505' ||
    error?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
    error?.code === 'SQLITE_CONSTRAINT_PRIMARYKEY'
  );
}

/** Query builder bound to a database, with inserts, updates and deletes. */
export class TableQuery extends QueryBuilder {
  constructor(owner, table) {
    super(table, owner);
    this.noLimit = owner.dialect === 'postgres' ? 'ALL' : '-1';
    this.table = this.nameSql(this.table);
  }

  // PostgreSQL folds unquoted names to lower case, so quote them there. SQLite
  // must not be: it reads an unknown "name" as a string.
  nameSql(name) {
    return this.db?.dialect === 'postgres' && PLAIN_NAME.test(name)
      ? name.split('.').map(quoteIdentifier).join('.')
      : name;
  }

  async all() {
    const { sql, bindings } = this.build();
    return this.db.query(sql, bindings);
  }

  async first() {
    return (await this.limit(1).all())[0] ?? null;
  }

  async count() {
    const { sql, bindings } = this.buildCount();
    return Number((await this.db.get(sql, bindings)).count);
  }

  /** Insert one row, or an array of rows with the same fields. Resolves to what was saved. */
  async insert(data) {
    const rows = Array.isArray(data) ? data : [data];
    const fields = Object.keys(rows[0] ?? {});
    if (fields.length === 0) {
      throw new DatabaseError('Nothing to insert', 'INSERT');
    }
    const values = [];
    const tuples = rows.map((row) => {
      if (Object.keys(row).length !== fields.length || !fields.every((f) => f in row)) {
        throw new DatabaseError('Every inserted row needs the same fields', 'INSERT');
      }
      return `(${fields.map((field) => bind(row[field], values)).join(', ')})`;
    });
    const saved = await this.db.query(
      `INSERT INTO ${this.table} (${fields.map(quoteIdentifier).join(', ')}) VALUES ${tuples.join(', ')} RETURNING *`,
      values
    );
    return Array.isArray(data) ? saved : saved[0];
  }

  /** Update the rows matched by where(). Resolves to how many changed. */
  async update(data) {
    const fields = Object.keys(data);
    if (fields.length === 0) {
      throw new DatabaseError('No fields to update', 'UPDATE');
    }
    const values = [];
    const clause = fields.map((f) => `${quoteIdentifier(f)} = ${bind(data[f], values)}`).join(', ');
    const where = this.requireWhere('update');
    const { changes } = await this.db.run(`UPDATE ${this.table} SET ${clause}${where}`, [
      ...values,
      ...this.bindings,
    ]);
    return changes;
  }

  /** Delete the rows matched by where(). Resolves to how many were deleted. */
  async delete() {
    const where = this.requireWhere('delete');
    return (await this.db.run(`DELETE FROM ${this.table}${where}`, this.bindings)).changes;
  }

  requireWhere(action) {
    if (this.whereConditions.length === 0) {
      throw new DatabaseError(
        `Refusing to ${action} every row: add where(), or use run() to do it on purpose`,
        action.toUpperCase()
      );
    }
    return this.whereSql();
  }
}

function bind(value, values) {
  if (value instanceof RawSql) {
    return value.sql;
  }
  values.push(value);
  return '?';
}

/**
 * Behaviour shared by both databases. Subclasses provide
 * `execute(connection, text, params)` and `begin(fn)`.
 */
class SqlDatabase {
  constructor(dialect) {
    this.dialect = dialect;
    this.transactions = new AsyncLocalStorage();
  }

  /** The open transaction this call belongs to, if any. */
  current() {
    const active = this.transactions.getStore();
    if (active?.closed) {
      throw new DatabaseError(
        'This transaction has already finished; await every query inside it',
        'TRANSACTION'
      );
    }
    return active ?? null;
  }

  /** Convert `?` placeholders to what this database expects. */
  prepare(text) {
    return text;
  }

  /** The placeholder for parameter `n`, counted from 1. */
  placeholder(_n) {
    return '?';
  }

  /** @returns {Promise<{ rows: object[], changes: number }>} */
  async send(text, params) {
    checkParams(params);
    return this.execute(this.current()?.connection ?? null, this.prepare(text), params);
  }

  /** Run a statement and resolve to its rows. */
  async query(text, params = []) {
    return (await this.send(text, params)).rows;
  }

  /** Run a statement and resolve to its first row, or null. */
  async get(text, params = []) {
    return (await this.send(text, params)).rows[0] ?? null;
  }

  /** Run a write and resolve to `{ changes }`, the number of rows affected. */
  async run(text, params = []) {
    const { changes } = await this.send(text, params);
    return { changes };
  }

  /** db.sql`SELECT * FROM t WHERE id = ${id}`: every ${} becomes a parameter. */
  async sql(strings, ...params) {
    checkParams(params);
    const text = strings.reduce((sql, part, i) => sql + this.placeholder(i) + part);
    return (await this.execute(this.current()?.connection ?? null, text, params)).rows;
  }

  /** Query builder: db.table('orders').where('status', 'open').all() */
  table(name) {
    return new TableQuery(this, name);
  }

  /**
   * Run `fn` in a transaction: everything it writes is saved, or, if it throws,
   * nothing is. Any query on this database inside `fn` takes part, including
   * ones made by functions it calls. Nested calls become savepoints.
   *
   * @template T
   * @param {(db: this) => Promise<T>} fn
   * @returns {Promise<T>}
   */
  async transaction(fn) {
    const outer = this.current();
    if (outer) {
      const name = `af_${++outer.savepoints}`;
      await this.execute(outer.connection, `SAVEPOINT ${name}`, []);
      try {
        const result = await fn(this);
        await this.execute(outer.connection, `RELEASE SAVEPOINT ${name}`, []);
        return result;
      } catch (error) {
        await this.execute(outer.connection, `ROLLBACK TO SAVEPOINT ${name}`, []);
        throw error;
      }
    }
    return this.begin(async (connection) => {
      const state = { connection, savepoints: 0, closed: false };
      try {
        return await this.transactions.run(state, () => fn(this));
      } finally {
        state.closed = true;
      }
    });
  }
}

class PostgresDatabase extends SqlDatabase {
  constructor(url, options) {
    super('postgres');
    this.client = new Bun.SQL(url, { max: 10, idleTimeout: 30, connectionTimeout: 10, ...options });
  }

  prepare(text) {
    return postgresText(text);
  }

  placeholder(n) {
    return `$${n}`;
  }

  async execute(connection, text, params) {
    const result = await (connection ?? this.client).unsafe(text, params);
    return { rows: [...result], changes: result.count ?? 0 };
  }

  begin(fn) {
    return this.client.begin(fn);
  }

  async batch(statements) {
    return this.transaction(async () => {
      for (const [text, params = []] of statements) {
        await this.run(text, params);
      }
    });
  }

  /** Run a script of several statements, without parameters. */
  async script(text) {
    await (this.current()?.connection ?? this.client).unsafe(text).simple();
  }

  async close() {
    await this.client.close({ timeout: 5 });
  }
}

class SqliteDatabase extends SqlDatabase {
  /** @param {() => import('bun:sqlite').Database} open */
  constructor(open, { shared = false } = {}) {
    super('sqlite');
    this.open = open;
    this.shared = shared;
    this.queue = Promise.resolve();
  }

  async execute(connection, text, params) {
    if (!connection) {
      // One connection: wait for an open transaction to finish, not join it
      await this.queue;
    }
    const native = connection ?? this.open();
    const values = params.map((v) => (v instanceof Date ? v.toISOString() : v));
    const statement = native.query(text);
    if (statement.columnNames.length > 0) {
      const rows = statement.all(...values);
      const writes = /^\s*(insert|update|delete|replace|with)\b/i.test(text);
      return { rows, changes: writes ? native.query('SELECT changes() AS n').get().n : 0 };
    }
    return { rows: [], changes: statement.run(...values).changes };
  }

  async begin(fn) {
    const previous = this.queue;
    let release;
    this.queue = new Promise((resolve) => (release = resolve));
    await previous;
    try {
      const native = this.open();
      native.run('BEGIN IMMEDIATE');
      const leave = this.shared ? enterAsyncTransaction(this.transactions) : () => {};
      try {
        const result = await fn(native);
        native.run('COMMIT');
        return result;
      } catch (error) {
        if (native.inTransaction) {
          native.run('ROLLBACK');
        }
        throw error;
      } finally {
        leave();
      }
    } finally {
      release();
    }
  }

  // Runs without yielding, so nothing else can happen between the statements
  async batch(statements) {
    statements.forEach(([, params = []]) => checkParams(params));
    const active = this.current();
    if (!active) {
      await this.queue;
    }
    runInTransaction(active?.connection ?? this.open(), (native) => {
      for (const [text, params = []] of statements) {
        native.query(text).run(...params);
      }
    });
  }

  async script(text) {
    const active = this.current();
    if (!active) {
      await this.queue;
    }
    (active?.connection ?? this.open()).run(text);
  }

  async close() {
    await this.queue;
    if (!this.shared) {
      this.open().close();
    }
  }
}

/**
 * Open a database of your own.
 *
 * @param {string} url - postgres://user:password@host/name, or a SQLite path
 * @param {{ max?: number }} [options] - PostgreSQL pool options
 */
export function connect(url, options = {}) {
  if (/^postgres(ql)?:\/\//i.test(url)) {
    return new PostgresDatabase(url, options);
  }
  if (/^[a-z][a-z0-9+.-]+:\/\//i.test(url) && !/^(sqlite|file):/i.test(url)) {
    throw new DatabaseError(
      `Unsupported database: ${url.split(':')[0]}. Use postgres:// or a SQLite file`,
      'CONNECT'
    );
  }
  const native = openDatabase(url.replace(/^(sqlite|file):(\/\/)?/i, ''));
  return new SqliteDatabase(() => native);
}

let shared = null;

/**
 * The project's database: PostgreSQL when DATABASE_URL (or `database.url` in
 * africode.config.js) is set, otherwise the project's SQLite file.
 */
export function database() {
  if (!shared) {
    const url = databaseUrl();
    shared = url
      ? connect(url, poolOptions())
      : new SqliteDatabase(() => getDatabase(), { shared: true });
  }
  return shared;
}

/** Close the project's database connections. The next use opens them again. */
export async function closeConnections() {
  const open = shared;
  shared = null;
  await open?.close();
}
