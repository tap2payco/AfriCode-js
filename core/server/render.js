/**
 * AfriCode SSR Engine
 * Implements Declarative Shadow DOM (DSD) for instant loading.
 * 
 * "The primary requirement... is the optimization of the rendering pipeline." - Blueprint
 */

import { file } from "bun";

// Registry of component definitions for SSR
// In a real framework, this would parse the component class
// For v1, we map tags to their Shadow DOM HTML
const componentRegistry = {
    'af-navbar': (attrs) => `
        <template shadowrootmode="open">
            <style>
                :host { display: block; font-family: 'Inter', system-ui; }
                nav { background: #1EB53A; padding: 16px; color: white; display: flex; justify-content: space-between; }
                .logo { font-weight: 800; font-size: 1.2rem; }
            </style>
            <nav>
                <div class="logo">${attrs.logo || 'AfriCode'}</div>
                <div class="links"><slot></slot></div>
            </nav>
        </template>
    `,
    'af-card': (attrs) => `
        <template shadowrootmode="open">
            <style>
            :host { display: block; background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 24px; color: white; }
            </style>
            <slot></slot>
        </template>
    `
};

// Bun-specific imports moved inside functions to allow browser-side evaluation without crashes
export async function renderPage(filePath) {
    const { file } = await import("bun");
    const fileRef = file(filePath);
    let html = await fileRef.text();

    // 1. SSR: Inject Declarative Shadow DOM
    // Matches <af-tag ...></af-tag>
    // Regex is simple for v1, real parser needed for production
    for (const [tag, renderFn] of Object.entries(componentRegistry)) {
        const regex = new RegExp(`<${tag}([^>]*)>`, 'g');

        html = html.replace(regex, (match, attrString) => {
            // Parse attributes
            const attrs = {};
            attrString.replace(/(\w+)="([^"]*)"/g, (m, key, value) => {
                attrs[key] = value;
            });

            // Return tag + DSD Template
            return `<${tag}${attrString}>${renderFn(attrs)}`;
        });
    }

    // 2. SEO: Inject Meta Tags if missing
    if (!html.includes('<meta name="generator"')) {
        html = html.replace('</head>', '<meta name="generator" content="AfriCode v1.0 SSR"></head>');
    }

    return new Response(html, {
        headers: { 'Content-Type': 'text/html' }
    });
}
