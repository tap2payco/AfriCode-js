import { beforeAll, beforeEach, afterAll, afterEach, expect } from 'bun:test';
import { GlobalWindow } from 'happy-dom';
// Tests use a throwaway database, never a file in the project.
process.env.DB_FILE = ':memory:';

const window = new GlobalWindow();
globalThis.window = window;
globalThis.document = window.document;
globalThis.HTMLElement = window.HTMLElement;
globalThis.customElements = window.customElements;
globalThis.KeyboardEvent = window.KeyboardEvent;
globalThis.Event = window.Event;
globalThis.CustomEvent = window.CustomEvent;
globalThis.navigator = window.navigator;
globalThis.fetch = () => Promise.resolve({ text: () => Promise.resolve('') });
globalThis.beforeAll = beforeAll;
globalThis.beforeEach = beforeEach;
globalThis.afterAll = afterAll;
globalThis.afterEach = afterEach;
globalThis.expect = expect;
globalThis.__AFRICODE_TEST__ = true;
