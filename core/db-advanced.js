/**
 * AfriCode Advanced ORM
 * Query builder, relationships, transactions, and migrations
 *
 * Features:
 * - Fluent query builder (.where, .select, .join, .orderBy, .limit)
 * - Relationship definitions (.hasMany, .belongsTo)
 * - Transaction support for ACID operations
 * - Migration runner for schema versioning
 */

import { resolve } from 'node:path';

import { buildAssignments, quoteIdentifier, runInTransaction } from './database.js';
import db, { query as dbQuery, get as dbGet, run as dbRun } from './db.js';
import { DatabaseError } from './errors.js';
import {
  appliedMigrations,
  applyMigration,
  ensureMigrationsTable,
  pendingMigrations,
  readMigration,
} from './migrations.js';

/**
 * Mark a string as trusted SQL, for expressions the query builder does not
 * accept as a name: `select(raw("strftime('%Y', created_at) AS year"))`.
 * Never pass user input to it.
 */
export function raw(sql) {
  return new RawSql(sql);
}

export class RawSql {
  constructor(sql) {
    this.sql = String(sql);
  }
}

const NAME = '[A-Za-z_][A-Za-z0-9_]*';
const COLUMN = new RegExp(`^${NAME}(\\.${NAME})?$`);
const TABLE = new RegExp(`^${NAME}( (AS )?${NAME})?$`, 'i');
// a column, *, table.*, or a function call on one, with an optional alias
const SELECTABLE = new RegExp(
  `^(\\*|${NAME}\\.\\*|${NAME}(\\.${NAME})?|${NAME}\\((DISTINCT )?(\\*|${NAME}(\\.${NAME})?)\\))( AS ${NAME})?$`,
  'i'
);
const OPERATORS = new Set([
  '=',
  '==',
  '!=',
  '<>',
  '<',
  '<=',
  '>',
  '>=',
  'LIKE',
  'NOT LIKE',
  'GLOB',
  'IS',
  'IS NOT',
  'IN',
  'NOT IN',
]);

/** Names cannot be bound as parameters, so only plain ones are let through. */
function checked(value, pattern, what) {
  if (value instanceof RawSql) {
    return value.sql;
  }
  if (typeof value === 'string' && pattern.test(value.trim())) {
    return value.trim();
  }
  throw new DatabaseError(
    `Invalid ${what}: ${JSON.stringify(value)}. Use raw() for a trusted SQL expression.`,
    'QUERY'
  );
}

function checkedOperator(operator) {
  const normalized = String(operator).trim().replace(/\s+/g, ' ').toUpperCase();
  if (!OPERATORS.has(normalized)) {
    throw new DatabaseError(`Invalid operator: ${JSON.stringify(operator)}`, 'QUERY');
  }
  return normalized;
}

function checkedCount(value, what) {
  const count = Number(value);
  if (value === '' || value === null || !Number.isSafeInteger(count) || count < 0) {
    throw new DatabaseError(`${what} must be a non-negative integer`, 'QUERY');
  }
  return count;
}

/**
 * Query Builder
 * Fluent interface for building SQL queries
 */
export class QueryBuilder {
  constructor(table, database = null) {
    this.table = checked(table, TABLE, 'table name');
    this.db = database;
    this.selectFields = ['*'];
    this.whereConditions = [];
    this.joinClauses = [];
    this.orderByClause = null;
    this.limitClause = null;
    this.offsetClause = null;
    this.noLimit = '-1'; // SQLite has no OFFSET without LIMIT
    this.bindings = [];
  }

  /**
   * Select specific columns
   */
  select(...fields) {
    this.selectFields =
      fields.length > 0 ? fields.map((field) => checked(field, SELECTABLE, 'select field')) : ['*'];
    return this;
  }

  /**
   * Add WHERE condition: where(field, value) or where(field, operator, value).
   * null matches NULL; IN and NOT IN take an array.
   */
  where(field, ...condition) {
    return this.addCondition(false, field, condition);
  }

  /**
   * Add OR WHERE condition
   */
  orWhere(field, ...condition) {
    return this.addCondition(true, field, condition);
  }

  addCondition(or, field, condition) {
    const value = condition.at(-1);
    let operator = condition.length > 1 ? checkedOperator(condition[0]) : '=';
    let placeholder = '?';
    let constant = null;

    if (operator === 'IN' || operator === 'NOT IN') {
      if (!Array.isArray(value)) {
        throw new DatabaseError(`${operator} needs an array`, 'QUERY');
      }
      if (value.length === 0) {
        // PostgreSQL has no empty list
        constant = operator === 'IN' ? '1 = 0' : '1 = 1';
      }
      placeholder = `(${value.map(() => '?').join(', ')})`;
      this.bindings.push(...value);
    } else if (value === null && ['=', '==', 'IS', '!=', '<>', 'IS NOT'].includes(operator)) {
      // `= NULL` is never true in SQL
      operator = ['=', '==', 'IS'].includes(operator) ? 'IS' : 'IS NOT';
      placeholder = 'NULL';
    } else {
      this.bindings.push(value);
    }

    this.whereConditions.push({
      field: checked(field, COLUMN, 'column name'),
      operator,
      value,
      placeholder,
      constant,
      or,
    });
    return this;
  }

  addJoin(type, table, field1, operator, field2) {
    this.joinClauses.push({
      table: checked(table, TABLE, 'table name'),
      field1: checked(field1, COLUMN, 'column name'),
      operator: checkedOperator(operator),
      field2: checked(field2, COLUMN, 'column name'),
      type,
    });
    return this;
  }

  /**
   * Add JOIN clause
   */
  join(table, field1, operator, field2) {
    return this.addJoin('INNER', table, field1, operator, field2);
  }

  /**
   * Add LEFT JOIN clause
   */
  leftJoin(table, field1, operator, field2) {
    return this.addJoin('LEFT', table, field1, operator, field2);
  }

  /**
   * Order by column
   */
  orderBy(field, direction = 'ASC') {
    const order = String(direction).trim().toUpperCase();
    if (order !== 'ASC' && order !== 'DESC') {
      throw new DatabaseError(`Invalid sort direction: ${JSON.stringify(direction)}`, 'QUERY');
    }
    this.orderByClause = `${this.nameSql(checked(field, COLUMN, 'column name'))} ${order}`;
    return this;
  }

  /**
   * Limit results
   */
  limit(count) {
    this.limitClause = checkedCount(count, 'limit');
    return this;
  }

  /**
   * Offset results
   */
  offset(count) {
    this.offsetClause = checkedCount(count, 'offset');
    return this;
  }

  /** How a checked name is written into the SQL. PostgreSQL overrides this. */
  nameSql(name) {
    return name;
  }

  fromSql() {
    const joins = this.joinClauses.map(
      (join) =>
        ` ${join.type} JOIN ${this.nameSql(join.table)} ON ${this.nameSql(join.field1)} ${join.operator} ${this.nameSql(join.field2)}`
    );
    return ` FROM ${this.table}${joins.join('')}`;
  }

  whereSql() {
    if (this.whereConditions.length === 0) {
      return '';
    }
    const conditions = this.whereConditions.map((cond, idx) => {
      const prefix = idx > 0 && cond.or ? 'OR' : idx > 0 ? 'AND' : '';
      const test =
        cond.constant ?? `${this.nameSql(cond.field)} ${cond.operator} ${cond.placeholder}`;
      return `${prefix} ${test}`.trim();
    });
    return ` WHERE ${conditions.join(' ')}`;
  }

  /**
   * Build SQL query
   */
  build() {
    const fields = this.selectFields.map((field) => this.nameSql(field)).join(', ');
    let sql = `SELECT ${fields}${this.fromSql()}${this.whereSql()}`;

    if (this.orderByClause) {
      sql += ` ORDER BY ${this.orderByClause}`;
    }

    if (this.limitClause !== null) {
      sql += ` LIMIT ${this.limitClause}`;
    } else if (this.offsetClause !== null) {
      sql += ` LIMIT ${this.noLimit}`;
    }

    if (this.offsetClause !== null) {
      sql += ` OFFSET ${this.offsetClause}`;
    }

    return { sql, bindings: this.bindings };
  }

  buildCount() {
    return {
      sql: `SELECT COUNT(*) as count${this.fromSql()}${this.whereSql()}`,
      bindings: this.bindings,
    };
  }

  /**
   * Execute query and get all results
   */
  all() {
    const { sql, bindings } = this.build();
    return dbQuery(sql, bindings);
  }

  /**
   * Execute query and get first result
   */
  first() {
    const { sql, bindings } = this.build();
    return dbGet(sql, bindings);
  }

  /**
   * Execute query and get count
   */
  count() {
    const { sql, bindings } = this.buildCount();
    return dbGet(sql, bindings)?.count || 0;
  }

  /**
   * Get SQL and bindings without executing
   */
  toSql() {
    return this.build();
  }
}

/**
 * Model Base Class
 * Provides common ORM functionality
 */
export class Model {
  constructor(data = {}) {
    this.data = data;
    this.relationships = {};
    this.isDirty = false;
  }

  /**
   * Define hasMany relationship
   */
  static hasMany(relationName, foreignModel, foreignKey, localKey = 'id') {
    return function () {
      const localValue = this.data[localKey];
      if (!localValue) {
        return [];
      }
      return new QueryBuilder(foreignModel.tableName).where(foreignKey, localValue).all();
    };
  }

  /**
   * Define belongsTo relationship
   */
  static belongsTo(relationName, parentModel, foreignKey, parentKey = 'id') {
    return function () {
      const foreignValue = this.data[foreignKey];
      if (!foreignValue) {
        return null;
      }
      return new QueryBuilder(parentModel.tableName).where(parentKey, foreignValue).first();
    };
  }

  /**
   * Get a relationship
   */
  getRelation(name) {
    if (!this.relationships[name]) {
      throw new Error(`Relationship "${name}" not defined on model`);
    }
    return this.relationships[name].call(this);
  }

  /**
   * Query builder for this model
   */
  static query() {
    return new QueryBuilder(this.tableName);
  }

  /**
   * Find by ID
   */
  static findById(id) {
    return new QueryBuilder(this.tableName).where('id', id).first();
  }

  /**
   * Find all
   */
  static all() {
    return new QueryBuilder(this.tableName).all();
  }

  /**
   * Create new record
   */
  static create(data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const placeholders = fields.map(() => '?').join(', ');

    const columns = fields.map(quoteIdentifier).join(', ');
    const sql = `INSERT INTO ${quoteIdentifier(this.tableName)} (${columns}) VALUES (${placeholders})`;
    const result = dbRun(sql, values);

    return { id: result.lastInsertRowid, ...data };
  }

  /**
   * Update record
   */
  static update(id, data) {
    const table = quoteIdentifier(this.tableName);
    const { clause, values } = buildAssignments(data);
    const hasTimestamp = dbQuery(`PRAGMA table_info(${table})`).some(
      (c) => c.name === 'updated_at'
    );
    const touch = hasTimestamp && !('updated_at' in data) ? ', updated_at = CURRENT_TIMESTAMP' : '';

    const sql = `UPDATE ${table} SET ${clause}${touch} WHERE id = ?`;
    return dbRun(sql, [...values, id]);
  }

  /**
   * Delete record
   */
  static delete(id) {
    const sql = `DELETE FROM ${quoteIdentifier(this.tableName)} WHERE id = ?`;
    return dbRun(sql, [id]);
  }
}

/**
 * Transaction Support
 * Queues writes and commits them as one unit: all are saved, or none are.
 * When a step depends on the result of an earlier one, use `transaction(fn)`
 * from core/db.js instead.
 */
export class Transaction {
  /** @param {import('bun:sqlite').Database} [database] - Default: the project database */
  constructor(database = null) {
    this.db = database;
    this.isActive = false;
    this.operations = [];
  }

  /**
   * Begin transaction (queues operations)
   */
  begin() {
    this.isActive = true;
    this.operations = [];
    return this;
  }

  /**
   * Add operation to transaction
   */
  addOperation(sql, bindings = []) {
    if (!this.isActive) {
      throw new Error('Transaction not active');
    }
    this.operations.push({ sql, bindings });
    return this;
  }

  /**
   * Commit transaction (executes all operations)
   */
  commit() {
    if (!this.isActive) {
      throw new Error('No active transaction');
    }

    try {
      // Execute all operations
      runInTransaction(this.db ?? db.native, (connection) => {
        for (const op of this.operations) {
          connection.query(op.sql).run(...op.bindings);
        }
      });
      this.isActive = false;
      this.operations = [];
      return true;
    } catch (error) {
      this.rollback();
      throw error;
    }
  }

  /**
   * Discard the queued operations. A failed commit() has already undone its writes.
   */
  rollback() {
    if (this.isActive) {
      this.isActive = false;
      this.operations = [];
    }
  }
}

/**
 * Migration Runner
 * Programmatic form of `africode migrate`: same files, same tracking table.
 */
export class MigrationRunner {
  /**
   * @param {import('bun:sqlite').Database} [database] - Default: the project database
   * @param {{ directory?: string }} [options] - Default: ./migrations
   */
  constructor(database = null, { directory = resolve('migrations') } = {}) {
    this.db = database ?? db.native;
    this.migrationsPath = directory;
    this.initMigrationsTable();
  }

  initMigrationsTable() {
    ensureMigrationsTable(this.db);
  }

  /**
   * Get list of executed migrations
   */
  getExecutedMigrations() {
    return appliedMigrations(this.db);
  }

  /**
   * Get list of pending migration files, in the order they will run
   */
  async getPendingMigrations() {
    return pendingMigrations(this.db, this.migrationsPath);
  }

  /**
   * Run a single migration and record it, atomically
   */
  runMigration(name, migrationSQL) {
    try {
      applyMigration(this.db, name, migrationSQL);
      return true;
    } catch (error) {
      throw new Error(`Migration ${name} failed: ${error.message}`, { cause: error });
    }
  }

  /**
   * Forget that a migration ran, so it runs again. Does not undo its changes.
   */
  rollbackMigration(name) {
    this.db.query('DELETE FROM _migrations WHERE name = ?').run(name);
  }

  /**
   * Run all pending migrations, stopping at the first failure
   */
  async runPending() {
    const results = [];
    for (const name of await this.getPendingMigrations()) {
      try {
        this.runMigration(name, readMigration(this.migrationsPath, name));
        results.push({ name, status: 'success' });
      } catch (error) {
        results.push({ name, status: 'failed', error: error.message });
        break;
      }
    }
    return results;
  }
}

/**
 * Define model relationships dynamically
 */
export function defineRelationships(TargetModel, relationships) {
  for (const [name, definition] of Object.entries(relationships)) {
    if (definition.type === 'hasMany') {
      TargetModel.prototype[name] = TargetModel.hasMany(
        name,
        definition.model,
        definition.foreignKey,
        definition.localKey
      );
    } else if (definition.type === 'belongsTo') {
      TargetModel.prototype[name] = TargetModel.belongsTo(
        name,
        definition.model,
        definition.foreignKey,
        definition.parentKey
      );
    }
  }
}

export default {
  raw,
  QueryBuilder,
  Model,
  Transaction,
  MigrationRunner,
  defineRelationships,
};
