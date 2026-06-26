/**
 * AfriCode Todo App
 * Simple Bun server with file-based pages and SQLite persistence.
 */

import { Database } from 'bun:sqlite';
import { resolve } from 'path';

const basePath = resolve(import.meta.dir);
const dbPath = resolve(basePath, 'todo.db');
const db = new Database(dbPath, { create: true });

// Initialize schema if needed
db.query(`
    CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

const server = Bun.serve({
    port: 3010,

    async fetch(req) {
        const url = new URL(req.url);
        const pathname = url.pathname;

        if (pathname === '/') {
            return new Response(Bun.file(resolve(basePath, 'public', 'index.html')),
                { headers: { 'Content-Type': 'text/html' } });
        }

        if (pathname === '/api/todos' && req.method === 'GET') {
            const todos = [...db.query('SELECT * FROM todos ORDER BY created_at DESC')].map(row => ({
                id: row[0],
                title: row[1],
                completed: Boolean(row[2]),
                created_at: row[3]
            }));
            return new Response(JSON.stringify(todos), {
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (pathname === '/api/todos' && req.method === 'POST') {
            const body = await req.json();
            if (!body?.title || typeof body.title !== 'string') {
                return new Response(JSON.stringify({ error: 'Invalid todo title' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
            }
            const result = db.query('INSERT INTO todos (title, completed) VALUES (?, ?)', [body.title, 0]);
            return new Response(JSON.stringify({ id: result.lastInsertRowid, title: body.title, completed: false }), {
                status: 201,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (pathname.startsWith('/api/todos/') && req.method === 'PATCH') {
            const id = Number(pathname.replace('/api/todos/', ''));
            if (!id) {
                return new Response(JSON.stringify({ error: 'Invalid id' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
            }
            const body = await req.json();
            const updated = db.query('UPDATE todos SET completed = ? WHERE id = ?', [body.completed ? 1 : 0, id]);
            return new Response(JSON.stringify({ id, completed: Boolean(body.completed) }), {
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (pathname.startsWith('/api/todos/') && req.method === 'DELETE') {
            const id = Number(pathname.replace('/api/todos/', ''));
            if (!id) {
                return new Response(JSON.stringify({ error: 'Invalid id' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
            }
            db.query('DELETE FROM todos WHERE id = ?', [id]);
            return new Response(JSON.stringify({ id }), {
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (pathname.startsWith('/app.js')) {
            return new Response(Bun.file(resolve(basePath, 'src', 'app.js')),
                { headers: { 'Content-Type': 'application/javascript' } });
        }

        if (pathname.startsWith('/styles.css')) {
            return new Response(Bun.file(resolve(basePath, 'public', 'styles.css')),
                { headers: { 'Content-Type': 'text/css' } });
        }

        return new Response('Not Found', { status: 404 });
    }
});

console.log(`\n📝 AfriCode Todo App`);
console.log(`   Running on http://localhost:${server.port}`);
