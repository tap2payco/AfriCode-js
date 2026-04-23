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

const args = process.argv.slice(2);
const command = args[0];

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
  ${colors.green}new${colors.reset}       Create a new project
  ${colors.green}migrate${colors.reset}   Run database migrations
  ${colors.green}help${colors.reset}      Show this help message

${colors.bold}Examples:${colors.reset}
  africode dev
  africode build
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

            // Routing
            if (path === '/') {path = '/pages/index.html';}
            else if (path === '/docs') {path = '/pages/docs.html';}
            else if (path === '/components') {path = '/pages/components.html';}
            else if (path === '/patterns') {path = '/pages/patterns.html';}
            else if (path === '/cultures') {path = '/pages/cultures.html';}
            else if (path === '/animations') {path = '/pages/animations.html';}

            // Serve static files
            const filePath = '.' + path;
            const file = Bun.file(filePath);

            if (await file.exists()) {
                const ext = path.split('.').pop();
                const types = {
                    html: 'text/html',
                    css: 'text/css',
                    js: 'application/javascript',
                    json: 'application/json',
                    svg: 'image/svg+xml',
                    png: 'image/png',
                    jpg: 'image/jpeg'
                };
                return new Response(file, {
                    headers: { 'Content-Type': types[ext] || 'text/plain' }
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
    console.log(`${colors.green}▶ Building for production...${colors.reset}\n`);

    const { mkdir, cp } = await import('fs/promises');
    const distDir = './dist';

    try {
        await mkdir(distDir, { recursive: true });
        await mkdir(`${distDir}/core`, { recursive: true });
        await mkdir(`${distDir}/styles`, { recursive: true });
        await mkdir(`${distDir}/components`, { recursive: true });

        // Copy core files
        await cp('./core', `${distDir}/core`, { recursive: true });
        await cp('./styles', `${distDir}/styles`, { recursive: true });
        await cp('./components', `${distDir}/components`, { recursive: true });
        await cp('./pages', `${distDir}/pages`, { recursive: true });

        console.log(`${colors.green}✓ Build complete!${colors.reset}`);
        console.log(`  Output: ${colors.blue}./dist${colors.reset}\n`);
    } catch (err) {
        console.error(`${colors.red}✗ Build failed:${colors.reset}`, err.message);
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
