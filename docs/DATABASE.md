# Database guide

AfriCode's built-in database layer uses Bun's `bun:sqlite` API. It is not an
ORM adapter for Drizzle or Prisma, and the package does not automatically
switch between SQLite, PostgreSQL, or MySQL.

## Built-in database module

The package's `core/db.js` module opens a SQLite database and exports
`query(sql, params)`, `get(sql, params)`, and `run(sql, params)`, together with
the framework's `User`, `Project`, `Component`, and `Session` operations.
Those built-in models use the schema initialized by that module.

```javascript
import { get, run } from '@africode/core/core/db.js';

const user = get('SELECT id, email FROM users WHERE id = ?', [userId]);

run('UPDATE users SET full_name = ? WHERE id = ?', [displayName, userId]);
```

Use bound parameters for values. Do not construct SQL by concatenating
untrusted input.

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
- Review Bun's SQLite documentation for transaction and concurrency details.

AfriCode does not provide built-in cloud database replication, connection
pooling, or cross-database compatibility.
