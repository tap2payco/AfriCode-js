/**
 * AfriCode HTML Template Engine
 * 
 * Provides the `html` tagged template literal for writing markup in JavaScript.
 * This is a lightweight, zero-compile template system (JSX alternative).
 * 
 * @module core/html
 */

/**
 * RawHtml wrapper class
 * Marks HTML content as safe and prevents escaping when interpolated
 * 
 * @class RawHtml
 * @param {string} content - The raw HTML content
 */
export class RawHtml {
  constructor(content) {
    this.content = content;
  }

  toString() {
    return this.content;
  }

  valueOf() {
    return this.content;
  }
}

/**
 * Escape HTML special characters to prevent XSS
 * 
 * @param {any} str - Value to escape
 * @returns {string} Escaped string
 */
function escapeHtml(str) {
  if (typeof str !== 'string') {return str;}
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  
  return str.replace(/[&<>"']/g, char => map[char]);
}

/**
 * Safely interpolate a value into HTML
 * - If RawHtml: insert as raw markup
 * - If array: recursively process and join
 * - If null/undefined/false: render empty string
 * - Otherwise: escape as text
 * 
 * @param {any} value - Value to interpolate
 * @returns {string}
 */
function interpolateValue(value) {
  // RawHtml: insert as raw markup (safe for nested templates)
  if (value instanceof RawHtml) {
    return value.toString();
  }
  
  // Arrays: recursively process and join
  if (Array.isArray(value)) {
    return value.map(v => interpolateValue(v)).join('');
  }
  
  // Falsy values: render empty string
  if (value === null || value === undefined || value === false) {
    return '';
  }
  
  // Functions: convert to string (for component functions, better to call them first)
  if (typeof value === 'function') {
    return escapeHtml(String(value));
  }
  
  // Everything else: escape as text
  return escapeHtml(String(value));
}

/**
 * Tagged template literal for HTML
 * Safely handles nested templates, arrays, and text escaping.
 * 
 * Returns a RawHtml wrapper so nested templates aren't double-escaped.
 * 
 * @param {TemplateStringsArray} strings 
 * @param  {...any} values 
 * @returns {RawHtml}
 * 
 * @example
 * // Nested templates (no escaping of markup)
 * const button = html`<af-button>Click</af-button>`;
 * const page = html`<div>${button}</div>`;
 * // Output: <div><af-button>Click</af-button></div>
 * 
 * @example
 * // Plain text (escaped for safety)
 * const user = html`<p>${userInput}</p>`;
 * // If userInput = "<script>alert('xss')</script>"
 * // Output: <p>&lt;script&gt;alert('xss')&lt;/script&gt;</p>
 * 
 * @example
 * // Arrays of templates
 * const items = [html`<li>Item 1</li>`, html`<li>Item 2</li>`];
 * const list = html`<ul>${items}</ul>`;
 * // Output: <ul><li>Item 1</li><li>Item 2</li></ul>
 */
export function html(strings, ...values) {
    let result = '';

    for (let i = 0; i < values.length; i++) {
        result += strings[i];
        result += interpolateValue(values[i]);
    }

    result += strings[strings.length - 1];
    
    // Return as RawHtml so nested html() calls aren't escaped
    return new RawHtml(result);
}

/**
 * Standard Root Layout
 * Similar to Next.js layout.js concept
 * 
 * @param {Object} options
 * @param {string} options.title - Page title
 * @param {string} options.meta - Meta tags
 * @param {RawHtml|string} options.children - Page content
 * @returns {RawHtml}
 */
export function Layout({ title = 'AfriCode App', meta = '', children }) {
    return html`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    ${meta}
    <link rel="stylesheet" href="/styles/africanity.css">
    <script type="module" src="/core/sdk.js"></script>
    <script type="module">
        import { init } from '/core/sdk.js';
        init();
    </script>
</head>
<body>
    ${children}
</body>
</html>`;
}


export default { html, Layout, RawHtml };
