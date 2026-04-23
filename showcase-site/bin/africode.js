#!/usr/bin/env bun
/**
 * AfriCode CLI
 * 
 * Commands:
 *   africode dev      - Start development server
 *   africode build    - Production build
 *   africode add      - Add component to project
 * 
 * @module bin/africode
 */

// --- SSR DOM SHIM (Must be first) ---
if (typeof globalThis.HTMLElement === 'undefined') {
    globalThis.HTMLElement = class HTMLElement { };
    globalThis.customElements = { define: () => { }, get: () => { } };
    globalThis.document = {
        createElement: () => ({
            classList: { add: () => { } },
            setAttribute: () => { },
            style: {}
        }),
        head: { appendChild: () => { } },
        body: { appendChild: () => { } }
    };
    globalThis.window = globalThis;
    globalThis.CSSStyleSheet = class CSSStyleSheet { replaceSync() { } };
}
// ------------------------------------

const args = process.argv.slice(2);
const command = args[0];
// Allows Web Components to be imported in Node/Bun environment
if (typeof global !== 'undefined') {
    global.HTMLElement = class HTMLElement { };
    global.customElements = {
        define: () => { },
        get: () => { }
    };
    global.document = {
        createElement: () => ({ classList: { add: () => { } }, setAttribute: () => { } }),
        head: { appendChild: () => { } }
    };
    global.window = global;
}
// --------------------

const colors = {
    green: '\x1b[32m',
    gold: '\x1b[33m',
    blue: '\x1b[34m',
    red: '\x1b[31m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};

function logo() {
    console.log(`
${colors.gold}╔═══════════════════════════════════════╗
║                                       ║
║   ${colors.green}█████╗ ███████╗██████╗ ██╗${colors.gold}          ║
║   ${colors.green}██╔══██╗██╔════╝██╔══██╗██║${colors.gold}          ║
║   ${colors.green}███████║█████╗  ██████╔╝██║${colors.gold}          ║
║   ${colors.green}██╔══██║██╔══╝  ██╔══██╗██║${colors.gold}          ║
║   ${colors.green}██║  ██║██║     ██║  ██║██║${colors.gold}          ║
║   ${colors.green}╚═╝  ╚═╝╚═╝     ╚═╝  ╚═╝╚═╝${colors.gold}          ║
║                                       ║
║   ${colors.reset}The Rhythmic Web Framework${colors.gold}          ║
╚═══════════════════════════════════════╝${colors.reset}
  `);
}

function help() {
    logo();
    console.log(`
${colors.bold}Usage:${colors.reset}
  africode <command> [options]

${colors.bold}Commands:${colors.reset}
  ${colors.green}dev${colors.reset}       Start development server
  ${colors.green}build${colors.reset}     Create production build
  ${colors.green}add${colors.reset}       Add a component (e.g., africode add sidebar)
  ${colors.green}new${colors.reset}       Create a new project (options: --template 3d)
  ${colors.green}migrate${colors.reset}   Run database migrations
  ${colors.green}help${colors.reset}      Show this help message

${colors.bold}Examples:${colors.reset}
  africode dev
  africode new my-app --template 3d
  africode add toast

${colors.gold}Powered by the rhythm of the continent.${colors.reset}
  `);
}

async function dev() {
    logo();
    console.log(`${colors.green}▶ Starting development server...${colors.reset}\n`);

    const server = Bun.serve({
        port: 3000,
        async fetch(req) {
            const url = new URL(req.url);
            let path = url.pathname;

            // 1. API Route Delegation
            if (path.startsWith('/api/')) {
                const { handleApiRequest } = await import('../core/server/router.js');
                const apiRes = await handleApiRequest(req);
                if (apiRes) {return apiRes;}
            }

            // 2. Root Redirect
            if (path === '/') {path = '/index';}

            // 3. JS-First Page Rendering (Next.js Style)
            // Route /about -> looks for pages/about.js
            const pageName = path.replace(/^\//, '').replace(/\.html$/, '');
            const jsPagePath = `./pages/${pageName}.js`;

            if (await Bun.file(jsPagePath).exists()) {
                try {
                    // Dynamic Import with Cache Busting (for Hot Reloading in Dev)
                    const pageModule = await import(`${process.cwd()}/pages/${pageName}.js?t=${Date.now()}`);

                    // execute loader if present
                    let loaderData = {};
                    if (typeof pageModule.loader === 'function') {
                        try {
                            loaderData = await pageModule.loader({ request: req, params: {} });
                        } catch (loadErr) {
                            console.error(`Loader failed for ${pageName}:`, loadErr);
                            return new Response(`Loader Error: ${loadErr.message}`, { status: 500 });
                        }
                    }

                    // Render Default Export
                    if (typeof pageModule.default === 'function') {
                        // Pass loader data to the component
                        const htmlContent = pageModule.default({ data: loaderData });
                        return new Response(htmlContent, {
                            headers: { 'Content-Type': 'text/html' }
                        });
                    }
                } catch (err) {
                    console.error(`Error rendering page ${pageName}:`, err);
                    return new Response(`Error rendering page: ${err.message}`, { status: 500 });
                }
            }

            // 4. Fallback to Static HTML (Legacy Support)
            // If .js doesn't exist, looking for .html
            if (await Bun.file(`./pages${path}.html`).exists()) {
                const { renderPage } = await import('../core/server/render.js');
                return await renderPage(`./pages${path}.html`);
            }

            // 5. Static Assets (CSS, Images, etc)
            const file = Bun.file('.' + url.pathname); // Use original path for assets

            if (await file.exists()) {

                // SSR Hook for HTML
                if (path.endsWith('.html')) {
                    const { renderPage } = await import('../core/server/render.js');
                    return await renderPage('.' + path);
                }

                const ext = path.split('.').pop();
                const types = {
                    html: 'text/html', css: 'text/css', js: 'application/javascript',
                    json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg'
                };
                return new Response(file, {
                    headers: { 'Content-Type': types[ext] || 'application/octet-stream' }
                });
            }

            return new Response('404 Not Found', { status: 404 });
        }
    });

    console.log(`${colors.green}✓ Server running at ${colors.blue}http://localhost:${server.port}${colors.reset}`);
    console.log(`${colors.gold}  Press Ctrl+C to stop${colors.reset}\n`);
}

async function build() {
    logo();
    console.log(`${colors.green}▶ Building for production (SSG + Islands)...${colors.reset}\n`);

    const { rm, cp, mkdir, readdir, writeFile } = await import('fs/promises');
    const path = await import('path');
    const distDir = './dist';
    const pagesDir = './pages';

    try {
        // Clean
        await rm(distDir, { recursive: true, force: true });
        await mkdir(distDir);

        // 1. Bundle Core SDK & Components (Islands)
        console.log('  Bundling JavaScript Islands...');
        const buildResult = await Bun.build({
            entrypoints: ['./core/sdk.js', './components/index.js'],
            outdir: './dist/assets',
            minify: true,
            splitting: true,
            target: 'browser',
            naming: '[name]-[hash].[ext]' // Cache busting
        });

        if (!buildResult.success) {
            throw new Error(buildResult.logs.join('\n'));
        }

        // 2. Static Site Generation (Pre-rendering)
        console.log('  Pre-rendering Pages (SSG)...');
        const pageFiles = await readdir(pagesDir);
        const routes = [];

        // Need the renderPage logic but adapted for Module imports
        // We can't easily reuse the dev server logic verbatim, so we implement the SSG loop here.

        for (const file of pageFiles) {
            if (!file.endsWith('.js')) {continue;}

            const name = file.replace('.js', '');
            const route = name === 'index' ? '/' : `/${name}`;
            routes.push(route);

            console.log(`    • Rendering ${route}...`);

            // Dynamic Import of the Page Component
            // CAUTION: In a real CLI, we might need to transpile or ignore CSS imports if they exist in JS.
            // But since we use vanilla JS + tagged templates, it should work in Bun.
            const pagePath = path.resolve(process.cwd(), pagesDir, file);
            const pageModule = await import(pagePath);

            // Execute Loader (Server-Side Data Fetching)
            let loaderData = {};
            if (typeof pageModule.loader === 'function') {
                loaderData = await pageModule.loader({ request: new Request(`http://localhost${route}`), params: {} });
            }

            // Render HTML
            if (typeof pageModule.default === 'function') {
                const htmlContent = pageModule.default({ data: loaderData });

                // We need to inject the hashed SDK script paths into the HTML
                // For simplicity, we'll assume the standard names or use a manifest interaction if we were more advanced.
                // For now, let's keep the SDK imports standard in Layout (or replace them here).
                // NOTE: The Layout component currently hardcodes /core/sdk.js. 
                // To support hashing, we'd need to update Layout or use a transform here. 
                // We will stick to standard paths for the "Islands" bundles for now to keep it simple.
                // Or better: write a small logic to replace the script src.

                const outputPath = path.join(distDir, `${name}.html`);
                await writeFile(outputPath, htmlContent);
            }
        }

        // 3. Generate Sitemap
        console.log('  Generating Sitemap...');
        const { generateSitemap } = await import('../core/seo.js');
        const sitemapXml = generateSitemap('https://your-domain.com', routes);
        await writeFile(path.join(distDir, 'sitemap.xml'), sitemapXml);

        // 4. Copy Static Assets
        console.log('  Copying Assets...');
        if (await Bun.file('./styles').exists()) {await cp('./styles', `${distDir}/styles`, { recursive: true });}
        // Copy public assets if any (assuming root level assets or create a public folder later)

        // 5. Create Server Entry (Optional, for dynamic hosting)
        const serverBuild = await Bun.build({
            entrypoints: ['./server.js'],
            outdir: './dist',
            target: 'bun'
        });

        console.log(`${colors.green}✓ Build complete!${colors.reset}`);
        console.log(`  Output: ${colors.blue}./dist${colors.reset} (Ready to deploy)`);
        console.log(`  Pages: ${colors.bold}${routes.length}${colors.reset} pre-rendered`);
        console.log(`  Sitemap: ${colors.blue}./dist/sitemap.xml${colors.reset}\n`);

    } catch (err) {
        console.error(`${colors.red}✗ Build failed:${colors.reset}`, err.message || err);
    }
}

async function addComponent(name) {
    if (!name) {
        console.log(`${colors.red}✗ Please specify a component name${colors.reset}`);
        console.log(`  Example: africode add sidebar\n`);
        return;
    }

    const components = {
        sidebar: 'af-sidebar',
        tooltip: 'af-tooltip',
        toast: 'af-toast',
        skeleton: 'af-skeleton',
        dropdown: 'af-dropdown'
    };

    if (!components[name]) {
        console.log(`${colors.red}✗ Unknown component: ${name}${colors.reset}`);
        console.log(`  Available: ${Object.keys(components).join(', ')}\n`);
        return;
    }

    console.log(`${colors.green}✓ Component ${colors.gold}${components[name]}${colors.green} is available in AfriCode!${colors.reset}`);
    console.log(`  Import with: import './components/${name}.js';\n`);
}

// Command router
switch (command) {
    case 'dev':
        dev();
        break;
    case 'build':
        build();
        break;
    case 'add':
        addComponent(args[1]);
        break;
    case 'migrate':
        const { runMigrations } = await import('../core/cli/migrator.js');
        await runMigrations();
        break;
    case 'new':
    case 'create':
    case 'init':
        const { createProject } = await import('./create-africode.js');
        await createProject(args[1]);
        break;
    case 'help':
    case '--help':
    case '-h':
        help();
        break;
    default:
        help();
}
