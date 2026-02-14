/**
 * AfriCode SEO Engine 🔍
 * 
 * Utilities for metadata management, Open Graph tags, and Sitemap generation.
 * Ensures "African Code" is discoverable by search engines.
 * 
 * @module core/seo
 */

import { html } from './html.js';

/**
 * Generate standard SEO Metadata
 * @param {Object} options 
 * @param {string} options.title - Page title
 * @param {string} options.description - Meta description (150-160 chars)
 * @param {string} options.image - URL to Open Graph image (social banner)
 * @param {string} options.url - Canonical URL
 * @param {string} options.type - 'website' or 'article'
 * @returns {string} HTML string of meta tags
 */
export function generateMetadata({
    title = 'AfriCode App',
    description = 'Built with the Rhythmic Web Framework.',
    image = '/assets/og-default.png',
    url = '',
    type = 'website'
} = {}) {
    return html`
        <!-- Standard -->
        <title>${title}</title>
        <meta name="description" content="${description}">
        <link rel="canonical" href="${url}">

        <!-- Open Graph / Facebook -->
        <meta property="og:type" content="${type}">
        <meta property="og:url" content="${url}">
        <meta property="og:title" content="${title}">
        <meta property="og:description" content="${description}">
        <meta property="og:image" content="${image}">

        <!-- Twitter -->
        <meta property="twitter:card" content="summary_large_image">
        <meta property="twitter:url" content="${url}">
        <meta property="twitter:title" content="${title}">
        <meta property="twitter:description" content="${description}">
        <meta property="twitter:image" content="${image}">
    `;
}

/**
 * Generate XML Sitemap
 * @param {string} baseUrl - Domain (e.g., https://africode.dev)
 * @param {string[]} routes - List of page routes (e.g., ['/', '/docs', '/about'])
 * @returns {string} XML Sitemap content
 */
export function generateSitemap(baseUrl, routes) {
    const cleanUrl = (url) => url.replace(/\/$/, ''); // Remove trailing slash
    const date = new Date().toISOString().split('T')[0];

    const urls = routes.map(route => `
    <url>
        <loc>${cleanUrl(baseUrl)}${route}</loc>
        <lastmod>${date}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>${route === '/' ? '1.0' : '0.8'}</priority>
    </url>
    `).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

export default { generateMetadata, generateSitemap };
