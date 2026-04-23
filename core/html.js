/**
 * AfriCode HTML Template Engine
 * 
 * Provides the `html` tagged template literal for writing markup in JavaScript.
 * This is a lightweight, zero-compile template system (JSX alternative).
 * 
 * @module core/html
 */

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
 * Tagged template literal for HTML
 * Handles array joining and basic sanitization.
 * 
 * @param {TemplateStringsArray} strings 
 * @param  {...any} values 
 * @returns {string}
 */
export function html(strings, ...values) {
    let result = '';

    values.forEach((value, i) => {
        result += strings[i];

        // Handle Arrays (e.g. mapping over a list)
        if (Array.isArray(value)) {
            result += value.join('');
        }
        // Handle falsy values (don't render 'undefined')
        else if (value === null || value === undefined || value === false) {
            result += '';
        }
        // Handle Functions/Components (Support <${Component} /> pattern)
        else if (typeof value === 'function') {
            // If it's a component function, we just want its name or result?
            // For simple composition: <${Navbar} /> might pass the function toString which is ugly.
            // Better pattern: ${Navbar({ logo: 'My App' })}
            // But to support Tagged Templates fully, we treat it as string if simple value.
            result += escapeHtml(value);
        }
        else {
            result += escapeHtml(value);
        }
    });

    result += strings[strings.length - 1];
    return result;
}

/**
 * Standard Root Layout
 * Similar to Next.js layout.js concept
 */
export function Layout({ title = 'AfriCode App', meta = '', children }) {
    return html`
<!DOCTYPE html>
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
</html>
    `;
}


export default { html, Layout };
