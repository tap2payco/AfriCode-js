/**
 * AfriCode Blog CMS Example
 * Bun server with SQLite persistence for blog posts.
 */

import { Database } from 'bun:sqlite';
import { resolve } from 'path';

const basePath = resolve(import.meta.dir);
const dbPath = resolve(basePath, 'blog.db');
const db = new Database(dbPath, { create: true });

db.query(`
    CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        author TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

const server = Bun.serve({
    port: 3020,
    async fetch(req) {
        const url = new URL(req.url);
        const pathname = url.pathname;

        if (pathname === '/') {
            return new Response(Bun.file(resolve(basePath, 'public', 'index.html')),
                { headers: { 'Content-Type': 'text/html' } });
        }

        if (pathname === '/app.js') {
            return new Response(Bun.file(resolve(basePath, 'src', 'app.js')),
                { headers: { 'Content-Type': 'application/javascript' } });
        }

        if (pathname === '/styles.css') {
            return new Response(Bun.file(resolve(basePath, 'public', 'styles.css')),
                { headers: { 'Content-Type': 'text/css' } });
        }

        if (pathname === '/api/posts' && req.method === 'GET') {
            const posts = [...db.query('SELECT id, title, body, author, created_at FROM posts ORDER BY created_at DESC')]
                .map(row => ({ id: row[0], title: row[1], body: row[2], author: row[3], created_at: row[4] }));
            return new Response(JSON.stringify(posts), { headers: { 'Content-Type': 'application/json' } });
        }

        if (pathname === '/api/posts' && req.method === 'POST') {
            const body = await req.json();
            if (!body?.title || !body?.body || !body?.author) {
                return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
            }
            const result = db.query('INSERT INTO posts (title, body, author) VALUES (?, ?, ?)', [body.title, body.body, body.author]);
            return new Response(JSON.stringify({ id: result.lastInsertRowid }), { status: 201, headers: { 'Content-Type': 'application/json' } });
        }

        return new Response('Not Found', { status: 404 });
    }
});

console.log(`\n📝 AfriCode Blog CMS`);
console.log(`   Running on http://localhost:${server.port}`);
