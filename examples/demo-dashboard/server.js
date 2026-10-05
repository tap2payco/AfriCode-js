/**
 * Demo Dashboard — Zero Config Static Server
 * Serves the React-less Web Component Vanilla bundle
 */
import { resolve } from 'path';

const basePath = resolve(import.meta.dir);

const server = Bun.serve({
    port: 3001,
    async fetch(req) {
        const url = new URL(req.url);
        let path = url.pathname;

        // Default to public/index.html
        if (path === '/') {path = '/public/index.html';}

        // Direct mapping
        let file;
        try {
            // Check if it's hitting /public (index.html, styles)
            if (path.startsWith('/public')) {
                file = Bun.file(resolve(basePath, 'public', path.replace('/public/', '')));
            } 
            else if (path.startsWith('/styles')) {
                file = Bun.file(resolve(basePath, 'src', path.replace(/^\//, '')));
            }
            // Check if it's hitting /src components (app.js, state)
            else {
                file = Bun.file(resolve(basePath, 'src', path.replace(/^\//, '')));
            }
            
            if (await file.exists()) {
                return new Response(file);
            }
        } catch {
            // Not a static file on disk - fall through to SPA routing below
        }

        // Fallback to index.html for SPA routing
        return new Response(Bun.file(resolve(basePath, 'public/index.html')));
    }
});

console.log(`\n📊 AfriCode Operations Dashboard`);
console.log(`   Running on http://localhost:${server.port}`);
console.log(`   Serving UI components via native Shadow DOM\n`);
