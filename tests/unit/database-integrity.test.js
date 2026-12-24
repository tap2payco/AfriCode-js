import { afterAll, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import { Database } from 'bun:sqlite';
import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

import { Model, MigrationRunner, QueryBuilder, raw, Transaction } from '../../core/db-advanced.js';
import { get, query, run, Session, transaction, User } from '../../core/db.js';
import { openDatabase } from '../../core/database.js';
import { applyMigration, ensureMigrationsTable } from '../../core/migrations.js';

const REPO = process.cwd();
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'africode-db-'));
afterAll(() => fs.rmSync(work, { recursive: true, force: true }));

function project(name) {
  const dir = path.join(work, name);
  fs.mkdirSync(path.join(dir, 'migrations'), { recursive: true });
  return dir;
}

/** Run code in its own process, in `cwd`, without the test suite's DB_FILE. */
function inProject(cwd, args, env = {}) {
  const { DB_FILE: _unused, ...base } = process.env;
  const result = spawnSync(process.execPath, args, {
    cwd,
    encoding: 'utf8',
    env: { ...base, ...env },
  });
  expect(result.status, result.stderr + result.stdout).toBe(0);
  return result.stdout.trim();
}
const REGISTER = `
  import { User } from ${JSON.stringify(path.join(REPO, 'core/db.js'))};
  User.create({ email: 'a@example.com', username: 'a', password_hash: 'x' });
`;

let userCount = 0;
function newUser() {
  const n = ++userCount;
  return User.create({
    email: `u${n}@db.test`,
    username: `u${n}-db`,
    password_hash: 'secret-hash',
  });
}

beforeEach(() => {
  run('DROP TABLE IF EXISTS t_orders');
  run('DROP TABLE IF EXISTS t_stock');
  run('CREATE TABLE t_stock (id INTEGER PRIMARY KEY, qty INTEGER CHECK (qty >= 0))');
  run('CREATE TABLE t_orders (id INTEGER PRIMARY KEY, item INTEGER REFERENCES t_stock(id))');
  run('INSERT INTO t_stock VALUES (1, 0), (2, 5)');
});

describe('database file', () => {
  it('honours DB_FILE and creates its folder', () => {
    const dir = project('env');
    inProject(dir, ['-e', REGISTER], { DB_FILE: './data/app.db' });
    const db = new Database(path.join(dir, 'data/app.db'));
    expect(db.query('SELECT email FROM users').get().email).toBe('a@example.com');
    db.close();
  });

  it('defaults to the project folder, not the installed package', () => {
    const dir = project('default');
    inProject(dir, ['-e', REGISTER]);
    expect(fs.existsSync(path.join(dir, 'africode.sqlite'))).toBe(true);
  });

  it('shares one file between `africode migrate`, the config and the models', () => {
    const dir = project('shared');
    fs.writeFileSync(
      path.join(dir, 'africode.config.js'),
      "export default { database: { client: 'sqlite', connection: { filename: './shop.db' } } };"
    );
    // The schema shipped in migrations/001: no username column
    fs.copyFileSync(
      path.join(REPO, 'migrations/001_initial_schema.sql'),
      path.join(dir, 'migrations/001.sql')
    );
    fs.writeFileSync(
      path.join(dir, 'migrations/002.sql'),
      'CREATE TABLE projects (id INTEGER PRIMARY KEY, client TEXT); CREATE TABLE items (id INTEGER);'
    );
    inProject(dir, [path.join(REPO, 'bin/africode.js'), 'migrate']);
    inProject(dir, ['-e', REGISTER], { DB_FILE: './shop.db' });

    const db = new Database(path.join(dir, 'shop.db'));
    expect(db.query('SELECT username FROM users').get().username).toBe('a');
    expect(db.query('SELECT count(*) n FROM _migrations').get().n).toBe(2);
    // the application's own `projects` table is not replaced
    expect(
      db
        .query('PRAGMA table_info(projects)')
        .all()
        .map((c) => c.name)
    ).toEqual(['id', 'client']);
    db.close();
  });
});

describe('transactions', () => {
  const orders = () => get('SELECT count(*) AS n FROM t_orders').n;

  it('saves nothing when a queued step fails', () => {
    const tx = new Transaction()
      .begin()
      .addOperation('INSERT INTO t_orders VALUES (1, 1)')
      .addOperation('UPDATE t_stock SET qty = qty - 1 WHERE id = 1');
    expect(() => tx.commit()).toThrow('CHECK constraint failed');
    expect(orders()).toBe(0);
  });

  it('saves everything or nothing with transaction(fn)', () => {
    const buy = (item) =>
      transaction(() => {
        run('INSERT INTO t_orders (item) VALUES (?)', [item]);
        run('UPDATE t_stock SET qty = qty - 1 WHERE id = ?', [item]);
        return get('SELECT qty FROM t_stock WHERE id = ?', [item]).qty;
      });
    expect(() => buy(1)).toThrow();
    expect(orders()).toBe(0);
    expect(buy(2)).toBe(4);
    expect(orders()).toBe(1);
  });

  it('rejects async callbacks and undoes what they wrote', () => {
    expect(() => transaction(async () => {})).toThrow('synchronous');
    expect(() =>
      transaction(() => {
        run('INSERT INTO t_orders (item) VALUES (2)');
        return Promise.resolve();
      })
    ).toThrow('synchronous');
    expect(orders()).toBe(0);
  });
});

describe('integrity and injection', () => {
  it('rejects a row that references a missing record', () => {
    expect(() => run('INSERT INTO t_orders (item) VALUES (999)')).toThrow('FOREIGN KEY');
  });

  it('refuses SQL in column names', () => {
    class Stock extends Model {
      static tableName = 't_stock';
    }
    expect(() => Stock.update(1, { 'qty = 500, id': 1 })).toThrow('Invalid column');
    expect(() => Stock.create({ 'id) VALUES (9) --': 1 })).toThrow('Invalid column');
    expect(() => User.update(newUser(), { "bio = 'x', theme": 'y' })).toThrow('Invalid column');
    expect(query('SELECT qty FROM t_stock ORDER BY id').map((r) => r.qty)).toEqual([0, 5]);
    Stock.update(1, { qty: 7 }); // a table without updated_at
    expect(Stock.findById(1).qty).toBe(7);
  });

  it('refuses SQL in every query builder position', () => {
    const q = () => new QueryBuilder('t_stock');
    expect(() => new QueryBuilder('t_stock; DROP TABLE users')).toThrow('Invalid table');
    expect(() => q().select('(SELECT password_hash FROM users)')).toThrow('Invalid select');
    expect(() => q().where('1=1 OR qty', 1)).toThrow('Invalid column');
    expect(() => q().where('qty', '= 1 OR 1 =', 1)).toThrow('Invalid operator');
    expect(() => q().orderBy('qty', 'DESC; DROP TABLE users')).toThrow('Invalid sort');
    expect(() => q().orderBy('(SELECT 1)')).toThrow('Invalid column');
    expect(() => q().limit('1; DROP TABLE users')).toThrow('limit');
    expect(() => q().join('users', 'a.id', '= 1 OR 1 =', 'b.id')).toThrow('Invalid operator');
  });

  it('still supports aggregates, aliases, raw(), IN, null and OFFSET', () => {
    const q = () => new QueryBuilder('t_stock');
    expect(q().select('SUM(qty) AS total').first().total).toBe(5);
    expect(q().select(raw('qty * 2 AS twice')).where('id', 2).first().twice).toBe(10);
    expect(q().where('id', 'in', [1, 2]).where('qty', '>', 1).all().length).toBe(1);
    expect(q().where('id', 'IN', []).all()).toEqual([]);
    expect(q().where('qty', null).all()).toEqual([]);
    expect(q().where('qty', '!=', null).all().length).toBe(2);
    expect(
      q()
        .orderBy('id', 'desc')
        .offset(1)
        .all()
        .map((r) => r.id)
    ).toEqual([1]);
    expect(q().orderBy('id').limit(1).offset(1).count()).toBe(2);
  });
});

describe('accounts', () => {
  it('expires sessions to the second, not at the end of the day', () => {
    const user = newUser();
    const at = (ms) => new Date(Date.now() + ms).toISOString();
    Session.create({ id: 'past', user_id: user, expires_at: at(-2000) });
    Session.create({ id: 'live', user_id: user, expires_at: at(60000) });
    expect(Session.findById('past')).toBeNull();
    expect(Session.findById('live').user_id).toBe(user);
    Session.cleanup();
    expect(query('SELECT id FROM sessions WHERE user_id = ?', [user])).toEqual([{ id: 'live' }]);
  });

  it('does not log values when updating a user', () => {
    const logs = ['log', 'error', 'warn', 'info'].map((m) =>
      spyOn(console, m).mockImplementation(() => {})
    );
    try {
      User.update(newUser(), { password_hash: 'new-secret' });
      expect(logs.flatMap((l) => l.mock.calls)).toEqual([]);
    } finally {
      logs.forEach((l) => l.mockRestore());
    }
  });
});

describe('migrations', () => {
  it('undoes a migration that fails partway', () => {
    const db = openDatabase(':memory:');
    ensureMigrationsTable(db);
    expect(() =>
      applyMigration(db, 'bad', 'CREATE TABLE one (id); INSERT INTO missing VALUES (1);')
    ).toThrow();
    expect(db.query("SELECT name FROM sqlite_master WHERE name = 'one'").all()).toEqual([]);
    expect(db.query('PRAGMA foreign_keys').get().foreign_keys).toBe(1);
    db.close();
  });

  it('allows a table rebuild but not orphaned rows', () => {
    const db = openDatabase(':memory:');
    ensureMigrationsTable(db);
    db.run(
      'CREATE TABLE p (id INTEGER PRIMARY KEY); CREATE TABLE c (pid INTEGER REFERENCES p(id));'
    );
    db.run('INSERT INTO p VALUES (1); INSERT INTO c VALUES (1);');
    applyMigration(
      db,
      'rebuild',
      'CREATE TABLE p2 (id INTEGER PRIMARY KEY, n TEXT); INSERT INTO p2 (id) SELECT id FROM p; DROP TABLE p; ALTER TABLE p2 RENAME TO p;'
    );
    expect(() => applyMigration(db, 'orphan', 'DELETE FROM p;')).toThrow('missing records');
    expect(db.query('SELECT count(*) n FROM p').get().n).toBe(1);
    db.close();
  });

  it('runPending reads the files, in order, and stops at a failure', async () => {
    const directory = path.join(project('runner'), 'migrations');
    fs.writeFileSync(path.join(directory, '1.sql'), 'CREATE TABLE a (id);');
    fs.writeFileSync(path.join(directory, '2.sql'), 'NOT SQL;');
    fs.writeFileSync(path.join(directory, '3.sql'), 'CREATE TABLE b (id);');
    const db = openDatabase(':memory:');
    const runner = new MigrationRunner(db, { directory });
    expect((await runner.runPending()).map((r) => r.status)).toEqual(['success', 'failed']);
    expect(await runner.getPendingMigrations()).toEqual(['2.sql', '3.sql']);
    db.close();
  });
});
