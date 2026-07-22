/**
 * Unit tests for the advanced ORM (db-advanced.js)
 */

import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { QueryBuilder } from '../../core/db-advanced.js';
import { Database } from 'bun:sqlite';

// Create an in-memory database for testing
let testDb;

beforeEach(() => {
  testDb = new Database(':memory:');
  // Create a test table
  testDb.query(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      age INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
  
  // Insert test data
  testDb.query("INSERT INTO users (name, email, age) VALUES (?, ?, ?)").run("John Doe", "john@example.com", 30);
  testDb.query("INSERT INTO users (name, email, age) VALUES (?, ?, ?)").run("Jane Smith", "jane@example.com", 25);
  testDb.query("INSERT INTO users (name, email, age) VALUES (?, ?, ?)").run("Bob Johnson", "bob@example.com", 35);
});

afterEach(() => {
  testDb.close();
});

describe('QueryBuilder', () => {
  it('should create a new query builder instance', () => {
    const qb = new QueryBuilder('users', testDb);
    expect(qb).toBeInstanceOf(QueryBuilder);
    expect(qb.table).toBe('users');
  });

  it('should select specific fields', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('name', 'email').where('id', 1).toSql();

    expect(result.sql).toContain('SELECT name, email');
    expect(result.sql).toContain('FROM users');
    expect(result.sql).toContain('WHERE');
  });

  it('should build a simple WHERE query', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('*').where('name', 'John Doe').toSql();

    expect(result.sql).toContain('SELECT * FROM users');
    expect(result.sql).toContain('WHERE name = ?');
    expect(result.bindings).toEqual(['John Doe']);
  });

  it('should build a WHERE query with operator', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('*').where('age', '>', 25).toSql();

    expect(result.sql).toContain('SELECT * FROM users');
    expect(result.sql).toContain('WHERE age > ?');
    expect(result.bindings).toEqual([25]);
  });

  it('should build an OR WHERE query', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('*').where('name', 'John Doe').orWhere('name', 'Jane Smith').toSql();

    expect(result.sql).toContain('SELECT * FROM users');
    expect(result.sql).toContain('WHERE name = ? OR name = ?');
    expect(result.bindings).toEqual(['John Doe', 'Jane Smith']);
  });

  it('should build a query with ORDER BY', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('*').orderBy('name', 'ASC').toSql();

    expect(result.sql).toContain('SELECT * FROM users');
    expect(result.sql).toContain('ORDER BY name ASC');
  });

  it('should build a query with LIMIT', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('*').limit(5).toSql();

    expect(result.sql).toContain('SELECT * FROM users');
    expect(result.sql).toContain('LIMIT 5');
  });

  it('should build a query with OFFSET', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('*').offset(10).toSql();

    expect(result.sql).toContain('SELECT * FROM users');
    expect(result.sql).toContain('OFFSET 10');
  });

  it('should build and return SQL and bindings correctly', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('name', 'email').where('age', '>', 25).toSql();

    expect(result).toHaveProperty('sql');
    expect(result).toHaveProperty('bindings');
    expect(result.sql).toContain('SELECT name, email FROM users');
    expect(result.sql).toContain('WHERE age > ?');
    expect(result.bindings).toEqual([25]);
  });

  it('should build a query with JOIN', () => {
    const qb = new QueryBuilder('users', testDb);
    // Since we don't have a related table, we'll just test the join clause generation
    const result = qb.select('users.name', 'users.email')
                     .join('orders', 'users.id', '=', 'orders.user_id')
                     .where('users.age', '>', 20)
                     .toSql();

    expect(result.sql).toContain('SELECT users.name, users.email FROM users');
    expect(result.sql).toContain('INNER JOIN orders ON users.id = orders.user_id');
    expect(result.sql).toContain('WHERE users.age > ?');
  });

  it('should build a query with LEFT JOIN', () => {
    const qb = new QueryBuilder('users', testDb);
    const result = qb.select('users.name', 'users.email')
                     .leftJoin('profiles', 'users.id', '=', 'profiles.user_id')
                     .toSql();

    expect(result.sql).toContain('SELECT users.name, users.email FROM users');
    expect(result.sql).toContain('LEFT JOIN profiles ON users.id = profiles.user_id');
  });
});

