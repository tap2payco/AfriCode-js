/**
 * AfriCode SSR DOM Shim
 * Allows Web Components to be imported in Node/Bun environment.
 */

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

// Global scope support for certain libraries
if (typeof global !== 'undefined') {
    global.HTMLElement = globalThis.HTMLElement;
    global.customElements = globalThis.customElements;
    global.document = globalThis.document;
    global.window = globalThis;
}
