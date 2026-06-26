/**
 * AfriCode Ecommerce Example
 * Bun server with SQLite persistence for products and cart.
 */

import { Database } from 'bun:sqlite';
import { resolve } from 'path';

const basePath = resolve(import.meta.dir);
const dbPath = resolve(basePath, 'ecommerce.db');
const db = new Database(dbPath, { create: true });

db.query(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        price INTEGER NOT NULL,
        inventory INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

db.query(`
    CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(product_id) REFERENCES products(id)
    )
`).run();

const existing = [...db.query('SELECT id FROM products LIMIT 1')];
if (existing.length === 0) {
    db.query('INSERT INTO products (name, description, price, inventory) VALUES (?, ?, ?, ?)', ['AfriCode Hoodie', 'Premium hoodie with African pattern accents.', 4500, 10]);
    db.query('INSERT INTO products (name, description, price, inventory) VALUES (?, ?, ?, ?)', ['Pattern Notebook', 'A4 notebook with procedural textile cover art.', 1800, 24]);
    db.query('INSERT INTO products (name, description, price, inventory) VALUES (?, ?, ?, ?)', ['Heritage Sticker Pack', 'Set of vinyl stickers with cultural motifs.', 800, 50]);
}

const server = Bun.serve({
    port: 3030,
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

        if (pathname === '/api/products' && req.method === 'GET') {
            const products = [...db.query('SELECT id, name, description, price, inventory FROM products ORDER BY created_at DESC')]
                .map(row => ({ id: row[0], name: row[1], description: row[2], price: row[3], inventory: row[4] }));
            return new Response(JSON.stringify(products), { headers: { 'Content-Type': 'application/json' } });
        }

        if (pathname === '/api/cart' && req.method === 'GET') {
            const cart = [...db.query('SELECT ci.id, p.name, p.price, ci.quantity FROM cart_items ci JOIN products p ON ci.product_id = p.id')]
                .map(row => ({ id: row[0], name: row[1], price: row[2], quantity: row[3] }));
            return new Response(JSON.stringify(cart), { headers: { 'Content-Type': 'application/json' } });
        }

        if (pathname === '/api/cart' && req.method === 'POST') {
            const body = await req.json();
            if (!body?.product_id || !body?.quantity) {
                return new Response(JSON.stringify({ error: 'Invalid cart data' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
            }
            db.query('INSERT INTO cart_items (product_id, quantity) VALUES (?, ?)', [body.product_id, body.quantity]);
            return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
        }

        return new Response('Not Found', { status: 404 });
    }
});

console.log(`\n🛍️ AfriCode Ecommerce Example`);
console.log(`   Running on http://localhost:${server.port}`);
