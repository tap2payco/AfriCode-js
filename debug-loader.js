// --- SSR DOM SHIM ---
if (typeof globalThis.HTMLElement === 'undefined') {
    globalThis.HTMLElement = class HTMLElement { };
    globalThis.customElements = { define: () => { }, get: () => { } };
    globalThis.document = {
        createElement: () => ({ classList: { add: () => { } }, setAttribute: () => { }, style: {} }),
        head: { appendChild: () => { } },
        body: { appendChild: () => { } }
    };
    globalThis.window = globalThis;
    globalThis.CSSStyleSheet = class CSSStyleSheet { replaceSync() { } };
}
// --------------------

// Use dynamic import so shim runs first
async function test() {
    try {
        const { loader } = await import('./pages/users.js');
        console.log("Running loader...");
        const data = await loader();
        console.log("Loader success:", data);
    } catch (err) {
        console.error("Loader failed:", err);
    }
}

test();
