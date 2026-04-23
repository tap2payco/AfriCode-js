# 🗄️ Database OS in AfriCode

The AfriCode Framework is fundamentally **ORM-agnostic**. We believe in explicitness, predictable behavior, and lower magic, prioritizing architectural patterns that map closely to raw SQL while preserving strict Type-Safety. 

Our official API provides database connectivity patterns that treat Drizzle ORM as the recommended default, while heavily supporting Prisma as a powerful developer ergonomic alternative.

---

## Part 1: Database Philosophy

Our ecosystem adheres to three core rules:
1. **Zero Black-Box Queries**: Database interactions should be highly legible to any incoming developer without needing to memorize specific ORM domain logic.
2. **Explicit Dependency Injection**: Data connectivity is passed into your route handlers, never implicitly summoned from thin air.
3. **Pluggable Adapters**: As demonstrated by our default `core/db.js` SQLite shim, AfriCode can pivot between LibSQL, PostgreSQL, or MySQL via specific connection plugins.

---

## Part 2: Recommended Path — Drizzle ORM

*Estimated preference weighting: 65%*

Drizzle pairs flawlessly with AfriCode due to its zero-dependency Edge-compatibility, raw SQL alignment, and incredible TypeScript safety map. 

### 1. Setup
Install the Drizzle driver and core ORM:
```bash
bun add drizzle-orm
bun add -D drizzle-kit
```

### 2. Schema Modeling (`schema.ts`)
Map your collections explicitly. Notice how closely this models physical DB layout:
```typescript
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  theme: text('theme').default('africanity'), // Connects to our UI!
  createdAt: integer('created_at', { mode: 'timestamp' })
});
```

### 3. Execution & Queries
In your route handlers, querying remains straightforward and highly performant:
```javascript
import { db } from './db.server.js';
import { users } from './schema.js';
import { eq } from 'drizzle-orm';

africode.registerRoute('/api/users', async (req) => {
    // Explicit, SQL-like query
    const results = await db.select().from(users).where(eq(users.theme, 'africanity'));
    return new Response(JSON.stringify(results));
});
```

### 4. Integration with Zod Validation
Drizzle flawlessly marries our strict Zod pipeline via `drizzle-zod`.
```javascript
import { createInsertSchema } from 'drizzle-zod';

// Automatically generates an AfriCode-compatible validation layer!
export const insertUserSchema = createInsertSchema(users); 
```

---

## Part 3: Supported Alternative — Prisma

*Estimated preference weighting: 35%*

Prisma offers massive developer ergonomic improvements via its powerful query engine and specialized syntax (`prisma.schema`). Choose Prisma if your team utilizes robust relations and requires advanced querying magic out of the box.

### 1. Setup
```bash
bun add prisma -D
bunx prisma init
```

### 2. Schema Workflow
Instead of writing TypeScript mappings, you write Prisma declarations:
```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  theme     String   @default("africanity")
  createdAt DateTime @default(now())
}
```

### 3. Usage in AfriCode
Integrate Prisma securely using our `onServerStart` plugin hook to handle graceful engine instantiation:
```javascript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

africode.plugins.register({
    name: 'africode-prisma',
    version: '1.0.0',
    compatibleWith: '^2.0.0'
}, {
    onRequest: async ({ req, meta }) => {
        // Inject Prisma strictly per request
        meta.db = prisma;
    }
});
```

---

## Part 4: Selection Guide

| Need / Priority | Recommendation | Rationale |
| :--- | :--- | :--- |
| **Edge Deployment & Bun Runtime** | **Drizzle** | Near-zero cold starts, exceptionally lightweight across distributed edge layers. |
| **SQL Predictability** | **Drizzle** | If you want to know exactly what SQL strings are executing on the DB floor without digging into engines. |
| **Complex Relationship Traversal** | **Prisma** | Offers unrivaled chained query abilities (e.g., retrieving `user.posts.comments`) out of the box. |
| **Rapid Prototyping** | **Prisma** | The Prisma Studio CLI immediately spins up GUI representations of the data model. |

---

> [!TIP]
> **Need help migrating from the base `core/db.js` layer?**
> The `africode migrate` command in the CLI handles backing up your local `afriCode.db` and can map its baseline layout into your new engine's local configuration.
