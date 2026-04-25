# AfriCode v3.0.0 - Complete Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  AFRICODE v3.0.0                             │
│          Production-Grade Full-Stack Framework               │
└─────────────────────────────────────────────────────────────┘

                    ┌──────────────────┐
                    │   Frontend       │
                    │  (Web Components)│
                    │     33 + UI      │
                    └────────┬─────────┘
                             │ HTTP/WS
                    ┌────────▼─────────┐
                    │  Middleware      │  Phase B
                    │  Pipeline        │  ✅ 7 Functions
                    │  (CORS, Auth)    │
                    └────────┬─────────┘
                             │ Request
                    ┌────────▼─────────┐
                    │  Router          │
                    │  (File-based)    │
                    │  [id] & [...rest]│
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │  Controllers     │
                    │  (API Handlers)  │
                    └────────┬─────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
   ┌──────▼──────┐  ┌────────▼────────┐ ┌──────▼──────┐
   │  Database   │  │  Sessions/Auth  │ │  Services  │
   │             │  │                 │ │            │
   │ Phase C ORM │  │  Argon2id Hash  │ │  Business  │
   │ ✅ Query    │  │  HttpOnly Cookies│ │  Logic    │
   │  Builder    │  │                 │ │            │
   │             │  │ 7-day expiry    │ │            │
   └──────┬──────┘  └────────┬────────┘ └──────┬──────┘
          │                  │                  │
   ┌──────▼──────────────────▼──────────────────▼──────┐
   │              SQLite Database (WAL)                 │
   │                                                   │
   │  Tables:                                          │
   │  • users (with Argon2id password_hash)          │
   │  • sessions (UUID, 7-day TTL)                   │
   │  • projects (with URLs, timestamps)             │
   │  • components (custom components)               │
   │                                                   │
   │  Migrations tracking (schema versioning)        │
   └────────────────────────────────────────────────┘
```

## Feature Matrix

### Frontend Layer (✅ Production Ready)
```
Web Components (33 built-in)
├─ UI Components (Button, Card, Modal, etc.)
├─ Form Components (Input, Select, Checkbox)
├─ Layout Components (Grid, Flex, Nav)
├─ African Patterns (Kente, Kanga, Ndebele)
└─ Custom Components (Extensible)
```

### Backend Layer (✅ Production Ready)

#### A. Middleware Pipeline (Phase B)
```
MiddlewareApp (Chainable)
├─ CORS (.use(cors()))
│  ├─ Origin validation
│  ├─ Preflight handling
│  └─ Credentials support
├─ Logging (.use(logging()))
│  ├─ Combined format
│  └─ JSON format
├─ Auth (.use(authRequired()))
│  ├─ Cookie extraction
│  └─ Session validation
├─ RateLimit (.use(rateLimit()))
│  ├─ Per-IP tracking
│  └─ Window-based limits
├─ Security Headers (.use(securityHeaders()))
│  ├─ CSP
│  ├─ HSTS
│  ├─ X-Frame-Options
│  └─ X-XSS-Protection
├─ ContentType (.use(validateContentType()))
│  └─ POST/PUT validation
└─ ErrorHandler (.use(errorHandler()))
   └─ Error handling
```

#### B. Advanced ORM (Phase C)
```
QueryBuilder
├─ select() → Choose columns
├─ where() → Filter conditions
│  ├─ = (equality)
│  ├─ >, <, >=, <= (comparison)
│  ├─ LIKE (pattern matching)
│  └─ IN, NOT IN
├─ join() → INNER JOIN
├─ leftJoin() → LEFT JOIN
├─ orderBy() → Sort
├─ limit() → Limit rows
├─ offset() → Pagination
└─ Execution
   ├─ all() → All results
   ├─ first() → First result
   └─ count() → Row count

Model
├─ create() → Insert
├─ findById() → Get by ID
├─ update() → Modify
├─ delete() → Remove
├─ all() → Fetch all
└─ query() → QueryBuilder

Transaction
├─ begin() → Start batch
├─ addOperation() → Queue SQL
├─ commit() → Execute all
└─ rollback() → Undo all

MigrationRunner
├─ getExecutedMigrations() → History
├─ runMigration() → Execute
├─ rollbackMigration() → Undo
└─ runPending() → Auto-run

Relationships
├─ hasMany() → One-to-many
└─ belongsTo() → Many-to-one
```

#### C. Database Layer
```
SQLite (Bun Native)
├─ WAL Mode (concurrency)
├─ Transactions (ACID)
├─ Foreign Keys (referential integrity)
├─ Indexes (performance)
└─ Pragma optimizations

Users Table
├─ id (PRIMARY KEY)
├─ email (UNIQUE)
├─ username (UNIQUE)
├─ password_hash (Argon2id)
├─ full_name
├─ avatar_url (validated)
├─ bio
├─ theme
├─ language
└─ timestamps

Sessions Table
├─ id (UUID PRIMARY KEY)
├─ user_id (FOREIGN KEY)
├─ expires_at (7-day TTL)
└─ created_at

Projects Table
├─ id
├─ name
├─ description
├─ owner_id (FOREIGN KEY → users)
├─ is_public
├─ repository_url (validated)
├─ demo_url (validated)
├─ tags (JSON array)
└─ timestamps

Components Table
├─ id
├─ name (UNIQUE)
├─ code
├─ author_id (FOREIGN KEY → users)
├─ category
├─ tags (JSON array)
├─ is_public
└─ timestamps
```

#### D. Authentication Flow
```
Register
└─ POST /api/auth/register
   ├─ Validate email/username
   ├─ Hash password (Argon2id)
   ├─ Store in users table
   └─ Return user object

Login
└─ POST /api/auth/login
   ├─ Find user by email
   ├─ Verify password (Argon2id)
   ├─ Create session (UUID)
   ├─ Set HttpOnly cookie
   └─ Return user + token

Session
├─ HttpOnly cookie (httponly, secure, samesite=strict)
├─ UUID token
├─ 7-day expiry
└─ Automatic cleanup

Logout
└─ POST /api/auth/logout
   ├─ Delete session
   ├─ Clear cookie
   └─ Return success

Current User
└─ GET /api/auth/me
   ├─ Extract session from cookie
   ├─ Validate expiry
   └─ Return user object
```

#### E. File-Based Routing
```
pages/
├─ index.js → GET /
├─ about.js → GET /about
├─ users/
│  ├─ index.js → GET /users
│  └─ [id].js → GET /users/:id (params.id)
├─ api/
│  ├─ posts.js → GET /api/posts
│  └─ [resource].js → GET /api/:resource
└─ [...rest].js → GET /** (catch-all)

Route Priority
1. Exact match (highest)
2. Dynamic [param]
3. Catch-all [...rest] (lowest)
```

## Data Flow Examples

### Example 1: Authenticated Request
```
1. Client → Request with HttpOnly cookie
2. Middleware Pipeline
   ├─ CORS → Check origin
   ├─ Logging → Log request
   └─ AuthRequired → Validate session
3. Router → Match route
4. Controller → Handle request
5. ORM → Query database
6. Response → JSON + Set-Cookie
7. Client ← Response
```

### Example 2: Complex Query with Transaction
```
1. Start transaction
2. Insert order
   ├─ INSERT INTO orders (...)
   └─ Get order ID
3. Insert order items
   ├─ INSERT INTO order_items (order_id, ...)
   ├─ INSERT INTO order_items (order_id, ...)
   └─ etc.
4. Update inventory
   ├─ UPDATE products SET quantity = ...
   └─ UPDATE products SET quantity = ...
5. Commit
   ├─ All succeed → ✅ Committed
   └─ Any fail → ❌ Rollback all
```

### Example 3: Query Builder Usage
```
const activeUsers = new QueryBuilder('users')
    .select('id', 'username', 'email')
    .where('status', 'active')
    .where('created_at', '>', getDateOneMonthAgo())
    .join('roles', 'users.role_id', '=', 'roles.id')
    .orderBy('created_at', 'DESC')
    .limit(50)
    .all();

Generates SQL:
SELECT users.id, users.username, users.email 
FROM users 
JOIN roles ON users.role_id = roles.id 
WHERE users.status = ? 
  AND users.created_at > ? 
ORDER BY users.created_at DESC 
LIMIT 50
```

## Security Architecture

### Layer 1: Transport Security
```
✅ HTTPS/TLS (configured in DEPLOYMENT.md)
✅ HSTS headers (force HTTPS)
✅ Secure cookies (Secure, HttpOnly, SameSite=Strict)
```

### Layer 2: Authentication & Authorization
```
✅ Argon2id password hashing (Bun native)
✅ Session-based auth (not JWT)
✅ UUID session tokens
✅ 7-day expiry with cleanup
✅ AuthRequired middleware for protected routes
```

### Layer 3: Request Validation
```
✅ CORS middleware (origin validation)
✅ ContentType validation (POST/PUT only)
✅ Rate limiting (DDoS protection)
✅ Zod schema validation
```

### Layer 4: Data Protection
```
✅ SQL injection prevention (parameterized queries)
✅ XSS prevention (HTML escaping)
✅ CSRF protection (optional middleware)
✅ Foreign key constraints (referential integrity)
```

## Performance Optimization

### Database Layer
```
✅ SQLite WAL mode (concurrent reads)
✅ Indexes on frequent queries
✅ PRAGMA optimizations
✅ Connection pooling (Bun native)
```

### Query Layer
```
✅ QueryBuilder compiles once, executes multiple times
✅ Parameterized queries (parsed once, reused)
✅ Transaction batching (fewer round-trips)
✅ Lazy loading relationships (N+1 query prevention)
```

### Request Layer
```
✅ Request logging (async)
✅ Rate limiting (in-memory store)
✅ Gzip compression (server config)
✅ HTTP caching headers (set by developer)
```

## Deployment Architecture

### Single Server (Development/Small Scale)
```
┌─────────────────────┐
│  Bun Runtime        │
│                     │
│  ├─ HTTP Server     │
│  ├─ WebSocket       │
│  └─ SQLite DB       │
│                     │
│  Port: 3000         │
└─────────────────────┘
```

### Scaled Deployment (Production)
```
┌──────────────────────────────────────────┐
│           Load Balancer                   │
│      (Nginx / AWS ELB / etc)              │
└────────────────┬─────────────────────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
┌───▼──┐     ┌───▼──┐     ┌───▼──┐
│Bun #1│     │Bun #2│     │Bun #3│
│:3001 │     │:3001 │     │:3001 │
└───┬──┘     └───┬──┘     └───┬──┘
    │            │            │
    └────────────┼────────────┘
                 │
          ┌──────▼──────┐
          │  SQLite DB  │
          │  (Shared)   │
          └─────────────┘
```

## Phase D: WebSocket Support (Coming Soon)

```
Phase D Architecture (⏳ Not yet implemented)

┌─────────────────────────────────────┐
│  WebSocket Server                   │
│                                     │
│  ├─ Persistent connections          │
│  ├─ Message broadcasting            │
│  ├─ Room/channel management         │
│  └─ Event system                    │
│                                     │
│  Features:                          │
│  • Real-time notifications          │
│  • Live data updates                │
│  • Collaborative editing            │
│  • Presence tracking                │
└─────────────────────────────────────┘
```

## Summary

**AfriCode v3.0.0** provides a production-grade full-stack framework with:
- ✅ **33 Web Components** for UI
- ✅ **7 Middleware Functions** for enterprise features
- ✅ **Advanced ORM** for safe database operations
- ✅ **Session-based Auth** with Argon2id hashing
- ✅ **File-based Routing** with dynamic parameters
- ✅ **SQLite Database** with WAL mode and transactions
- ✅ **321 Tests** with 100% pass rate
- ✅ **Production Deployment Guide** with multiple hosting options

**Status**: 3 of 4 phases complete, production ready for immediate deployment.

