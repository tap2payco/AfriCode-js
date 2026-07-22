/**
 * AfriCode Build Command
 */
import { logo, colors } from '../ui.js';
import { rm, cp, mkdir, readdir, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { RawHtml } from '../../html.js';
import { actions } from '../../actions.js';
import { sessionStore } from '../../session-store.js';
import { getConfig } from '../../config.js';

export async function normalizeRenderOutput(htmlContent) {
    if (htmlContent && typeof htmlContent.text === 'function') {
        return await htmlContent.text();
    }

    if (htmlContent instanceof RawHtml) {
        return htmlContent.toString();
    }

    if (typeof htmlContent === 'string') {
        return htmlContent;
    }

    if (htmlContent === null || htmlContent === undefined) {
        return '';
    }

    if (typeof htmlContent === 'object') {
        try {
            return JSON.stringify(htmlContent);
        } catch (err) {
            return String(htmlContent);
        }
    }

    return String(htmlContent);
}

export async function build() {
    logo();
    console.log(`${colors.green}▶ Building for production (SSG + Islands)...${colors.reset}\n`);

    const distDir = './dist';
    const cwd = process.cwd();
    const resolveProjectDir = (name) => {
        const candidates = [`./src/${name}`, `./${name}`];
        return candidates.find((candidate) => existsSync(path.join(cwd, candidate))) || candidates[0];
    };
    const pagesDir = resolveProjectDir('pages');
    const componentsDir = resolveProjectDir('components');
    const stylesDir = resolveProjectDir('styles');

    try {
        const buildStart = performance.now();
        await rm(distDir, { recursive: true, force: true });
        await mkdir(distDir);

        console.log('  Bundling JavaScript Islands...');
        const bundleStart = performance.now();

        // Resolve core paths relative to the framework - Robust for Windows
        const __filename = fileURLToPath(import.meta.url);
        const __dirname = path.dirname(__filename);
        const frameworkCoreDir = path.resolve(__dirname, '../../');
        // Use sdk-browser.js for browser builds to avoid server-only imports
        const sdkPath = path.join(frameworkCoreDir, 'sdk-browser.js');
        const projectComponentsPath = path.resolve(cwd, `${componentsDir}/index.js`);

        // Check if paths exist before building
        if (!await Bun.file(sdkPath).exists()) {throw new Error(`SDK not found at ${sdkPath}`);}
        if (!await Bun.file(projectComponentsPath).exists()) {throw new Error(`Project components not found at ${projectComponentsPath}`);}

        console.log(`    SDK Entry: ${sdkPath}`);
        console.log(`    Components Entry: ${projectComponentsPath}`);

        let buildResult;
        try {
            buildResult = await Bun.build({
                entrypoints: [sdkPath, projectComponentsPath],
                outdir: './dist/assets',
                minify: true,
                splitting: true,
                target: 'browser',
                naming: '[name]-[hash].[ext]'
            });
        } catch (bundleErr) {
            console.error(`${colors.red}    ! Bun.build threw an exception:${colors.reset}`, bundleErr);
            throw bundleErr;
        }

        // Log all build output for debugging
        for (const log of buildResult.logs) {
            console.log(`  ${log.level === 'error' ? colors.red : colors.blue} ${log.message}${colors.reset}`);
        }

        const bundleEnd = performance.now();
        console.log(`  ${colors.blue}⚡ Bundled in ${(bundleEnd - bundleStart).toFixed(2)}ms${colors.reset}`);

        if (!buildResult.success) {
            throw new Error('Bundle failed');
        }

        console.log('  Pre-rendering Pages (SSG)...');
        const pageFiles = await readdir(pagesDir);
        const routes = [];

        for (const file of pageFiles) {
            if (!file.endsWith('.js')) {continue;}

            const name = file.replace('.js', '');
            const route = name === 'index' ? '/' : `/${name}`;
            routes.push(route);

            const renderStart = performance.now();
            console.log(`    • Rendering ${route}...`);
            const pagePath = path.resolve(process.cwd(), pagesDir, file);
            const pageModule = await import(pagePath);

            let loaderData = {};
            if (typeof pageModule.loader === 'function') {
                loaderData = await pageModule.loader({ request: new Request(`http://localhost${route}`), params: {} });
            }

            if (typeof pageModule.default === 'function') {
                const sessionId = 'africode-ssg-build';
                const requestUrl = new URL(`http://localhost${route}`);
                const renderContext = {
                    data: loaderData,
                    req: new Request(requestUrl),
                    url: requestUrl,
                    method: 'GET',
                    headers: new Headers(),
                    pathname: route,
                    params: {},
                    config: getConfig(),
                    projectRoot: cwd,
                    sessionId,
                    state: sessionStore.get(sessionId),
                    actions,
                    sessionStore,
                    route: { path: route, params: {}, isDynamic: false, isApi: false }
                };
                let htmlContent = await pageModule.default(renderContext);
                htmlContent = await normalizeRenderOutput(htmlContent);
                const outputPath = path.join(distDir, `${name}.html`);
                await writeFile(outputPath, htmlContent);
                const renderEnd = performance.now();
                console.log(`      ${colors.blue}⚡ ${name} pre-rendered in ${(renderEnd - renderStart).toFixed(2)}ms${colors.reset}`);
            }
        }

        console.log('  Generating Sitemap...');
        const seoPath = path.join(frameworkCoreDir, 'seo.js');
        const { generateSitemap } = await import(seoPath);
        const sitemapXml = generateSitemap('https://your-domain.com', routes);
        await writeFile(path.join(distDir, 'sitemap.xml'), sitemapXml);

        console.log('  Copying Assets...');
        if (await Bun.file(stylesDir).exists()) {await cp(stylesDir, `${distDir}/styles`, { recursive: true });}

        if (await Bun.file('./server.js').exists()) {
            console.log('  Bundling Production Server...');
            await Bun.build({
                entrypoints: ['./server.js'],
                outdir: './dist',
                target: 'bun'
            });
        }

        const buildEnd = performance.now();
        const totalTime = ((buildEnd - buildStart) / 1000).toFixed(2);

        // Write performance metrics
        await writeFile(path.join(distDir, 'performance.json'), JSON.stringify({
            totalBuildTime: totalTime,
            bundleTime: (bundleEnd - bundleStart).toFixed(2),
            pageCount: routes.length,
            timestamp: new Date().toISOString()
        }, null, 2));

        console.log(`\n${colors.green}✓ Build complete in ${totalTime}s!${colors.reset}`);
        console.log(`  Output: ${colors.blue}./dist${colors.reset} (Ready to deploy)`);
        console.log(`  Pages: ${colors.bold}${routes.length}${colors.reset} pre-rendered`);
        console.log(`  Sitemap: ${colors.blue}./dist/sitemap.xml${colors.reset}\n`);

    } catch (err) {
        console.error(`${colors.red}✗ Build failed:${colors.reset}`, err.message || err);
        throw err;
    }
}
