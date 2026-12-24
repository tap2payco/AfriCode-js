# Database guide

AfriCode's built-in database layer uses Bun's `bun:sqlite` API. It is not an
ORM adapter for Drizzle or Prisma, and the package does not automatically
switch between SQLite, PostgreSQL, or MySQL.

## Built-in database module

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

### Which file

The first of these that is set: the `DB_FILE` environment variable,
`database.connection.filename` in `africode.config.js`, then
`./africode.sqlite`. Relative paths start at the project folder. The built-in
accounts, the ORM and `africode migrate` all use this one file. Foreign keys
are enforced, and a locked database is retried for 5 seconds.

### Transactions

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

AfriCode does not provide built-in cloud database replication, connection
pooling, or cross-database compatibility.
