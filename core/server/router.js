/**
 * AfriCode development API router.
 *
 * Uses the same recursive FileSystemRouter as the production runtime so
 * `src/pages/api` and nested API routes work in `africode dev` too.
 */

import { FileSystemRouter } from '../router.js';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const routerCache = new Map();

function getRouter(pagesDir) {
    const absolutePagesDir = resolve(process.cwd(), pagesDir);
    let router = routerCache.get(absolutePagesDir);

    if (!router) {
        router = new FileSystemRouter(absolutePagesDir);
        routerCache.set(absolutePagesDir, router);
        for (const route of router.getRoutes().apis) {
            console.log(`[AfriCode] Registered API route: ${route.pattern}`);
        }
    }

    return router;
}

async function getConfiguredPagesDir() {
    const configPath = resolve(process.cwd(), 'africode.config.js');

    try {
        const config = (await import(configPath + '?t=' + Date.now())).default || {};
        return config.directories?.pages || config.pagesDir ||
            (existsSync(resolve(process.cwd(), 'src/pages')) ? 'src/pages' : 'pages');
    } catch {
        return existsSync(resolve(process.cwd(), 'src/pages')) ? 'src/pages' : 'pages';
    }
}

async function executeHandler(module, req) {
    const method = req.method.toUpperCase();

    if (module[method]) {
        return await module[method](req);
    }

    if (module.default) {
        return await module.default(req);
    }

    return new Response('Method Not Allowed', { status: 405 });
}

export async function handleApiRequest(req, options = {}) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    if (pathname.startsWith('/api/auth/')) {
        try {
            const { handleAuthRequest } = await import('./auth-endpoints.js');
            const authResponse = await handleAuthRequest(req, pathname);
            if (authResponse) return authResponse;
        } catch (err) {
            console.error(`Auth endpoint error at ${pathname}:`, err);
            return new Response(JSON.stringify({ error: err.message }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    }

    const pagesDir = options.pagesDir || await getConfiguredPagesDir();
    const route = getRouter(pagesDir).resolve(pathname);

    if (!route?.isApi) return null;

    try {
        const moduleUrl = pathToFileURL(route.filePath).href + '?t=' + Date.now();
        const module = await import(moduleUrl);
        return await executeHandler(module, req);
    } catch (err) {
        console.error(`Status 500 at ${pathname}:`, err);
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
