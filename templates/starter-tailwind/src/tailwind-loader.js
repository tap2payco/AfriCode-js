/**
 * AfriCode + Tailwind CSS Integration
 *
 * This script loads the compiled Tailwind CSS output and injects it
 * into AfriCode's global sheet system. Once injected, every AfriCode
 * Web Component that calls `this.loadStyles()` will automatically
 * adopt Tailwind utility classes inside its Shadow DOM.
 *
 * Usage: import this file in your src/index.js (or any entry point).
 */
import { AfriCodeComponent } from 'africode/components/base.js';

async function injectTailwind() {
    try {
        const response = await fetch('/styles/tailwind.out.css');
        if (!response.ok) {
            console.warn('[AfriCode/Tailwind] Could not load tailwind.out.css — did you run build:css?');
            return;
        }
        const css = await response.text();
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        AfriCodeComponent.injectGlobalSheet(sheet);
        console.log('[AfriCode/Tailwind] Tailwind utilities injected into Shadow DOM.');
    } catch (err) {
        console.warn('[AfriCode/Tailwind] Failed to inject Tailwind:', err);
    }
}

injectTailwind();
