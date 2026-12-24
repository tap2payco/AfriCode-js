# Database guide

AfriCode works with SQLite and PostgreSQL through one API, using the clients
built into Bun, so there is nothing extra to install. SQLite is the default and
suits one server. Use PostgreSQL for several servers or many people writing at
once.

## Choose a database

```bash
DATABASE_URL=postgres://user:password@db.example:5432/shop?sslmode=verify-full
```

Without `DATABASE_URL` (or `database.url` in `africode.config.js`), the project
uses its SQLite file. `sslmode=verify-full` encrypts the connection and checks
the server's identity: use it whenever the database is on another machine. Each
server opens up to 10 connections; change that with `database: { max: 20 }`.

MySQL is not supported. Moving existing data from SQLite to PostgreSQL is up to
you: AfriCode does not copy it.

## Queries

```javascript
import { database } from '@africode/core/core/sql.js';

const db = database();

const open = await db
  .table('orders')
  .where('status', 'open')
  .orderBy('created_at', 'DESC')
  .limit(20)
  .all();
const order = await db.table('orders').insert({ customer_id: 7, status: 'open' });
await db.table('orders').where('id', order.id).update({ status: 'paid' });
await db.table('orders').where('id', order.id).delete();

// Your own SQL. Each ${} is sent separately and cannot change the statement.
const top = await db.sql`SELECT customer_id, sum(total) AS spent FROM orders
  WHERE created_at > ${since} GROUP BY customer_id`;
// Or with ? on both databases (write ?? for PostgreSQL's ? operator)
const one = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
```

`insert`, `update` and `delete` return the saved row or the number of rows
changed. `update` and `delete` refuse to run without `where`. Pick the fields
you accept from a request yourself, or a visitor could set a column such as
`price`.

`LIKE` ignores the case of English letters on SQLite but not on PostgreSQL.

PostgreSQL returns `NUMERIC` and `BIGINT` values, including `count(*)` in your
own SQL, as strings, so that no digits are lost. Store money as whole cents in
an integer column.

### Transactions

```javascript
await db.transaction(async () => {
  const lock = db.dialect === 'postgres' ? ' FOR UPDATE' : '';
  const item = await db.get(`SELECT qty FROM stock WHERE id = ?${lock}`, [itemId]);
  if (item.qty < 1) throw new Error('Out of stock');
  await db.table('orders').insert({ item_id: itemId });
  await db
    .table('stock')
    .where('id', itemId)
    .update({ qty: item.qty - 1 });
});
```

Everything is saved, or, if anything throws, nothing is. Queries made by
functions you call inside take part too. Await every query, and do not make
network calls inside: on SQLite other writers wait until it ends. On
PostgreSQL, `FOR UPDATE` makes others wait for that row, which is what stops
two people buying the last item.

### Migrations

`africode migrate` runs each `.sql` file in `migrations/` once, in name order,
on whichever database the project uses. Several servers can run it at the same
time. The two databases spell some things differently, so a file can be for one
only: `001_tables.postgres.sql` and `001_tables.sqlite.sql`.

## SQLite-only modules

`core/db.js` and `core/db-advanced.js` came first and work only with SQLite.
They still work, and throw an error when `DATABASE_URL` points at PostgreSQL.
Use `core/sql.js` for new code.

### `core/db.js`

The package's `core/db.js` module opens a SQLite database and exports
`query(sql, params)`, `get(sql, params)`, `run(sql, params)` and
`transaction(fn)`, together with
the framework's `User`, `Project`, `Component`, and `Session` operations.
Those built-in models use the schema initialized by that module.

```javascript
import { get, run } from '@africode/core/core/db.js';

const user = get('SELECT id, email FROM users WHERE id = ?', [userId]);

run('UPDATE users SET full_name = ? WHERE id = ?', [displayName, userId]);
```

Use bound parameters for values. Do not construct SQL by concatenating
untrusted input.

### Which SQLite file

The first of these that is set: the `DB_FILE` environment variable,
`database.connection.filename` in `africode.config.js`, then
`./africode.sqlite`. Relative paths start at the project folder. The built-in
accounts, the ORM and `africode migrate` all use this one file. Foreign keys
are enforced, and a locked database is retried for 5 seconds.

### Synchronous transactions

Use a transaction whenever two writes must both happen, such as saving an
order and reducing stock. If the function throws, nothing is saved. It must be
synchronous: do network calls before or after it.

```javascript
import { get, run, transaction } from '@africode/core/core/db.js';

transaction(() => {
  const item = get('SELECT qty FROM stock WHERE id = ?', [itemId]);
  if (item.qty < 1) throw new Error('Out of stock');
  run('INSERT INTO orders (item_id) VALUES (?)', [itemId]);
  run('UPDATE stock SET qty = qty - 1 WHERE id = ?', [itemId]);
});
```

### Query builder and models

`QueryBuilder` and `Model` (`core/db-advanced.js`) bind values and refuse any
table, column, operator or sort direction that is not a plain name. For a
trusted expression, use `raw()`, and never pass user input to it.

`Model.create` and `Model.update` write every field they are given. Pick the
allowed fields from a request first, or a visitor could set a column such as
`role`.

## Project-owned database

For application-specific tables, use Bun's SQLite API or another database
client you have intentionally added and configured for your application:

```javascript
import { Database } from 'bun:sqlite';

const db = new Database('./data/app.sqlite');
const rows = db.query('SELECT id, title FROM tasks WHERE owner_id = ?').all(userId);
```

Choose and implement your own migration and backup process for application
tables. The existence of `africode migrate` does not replace reviewing the
schema and migration behavior of a project.

## Operational notes

- SQLite is a local database file; persistent storage and backup handling are
  the application's responsibility.
- Treat the database and its `-wal`/`-shm` sidecar files as application data.
- Do not commit production databases, credentials, or personal data.
- Use a separate database path and test data for local development.
- Review Bun's SQLite documentation for concurrency details.

AfriCode does not provide replication or backups. Set those up with your
database host, and practise restoring.
