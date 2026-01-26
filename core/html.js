/**
 * AfriCode HTML Template Engine
 * 
 * Provides the `html` tagged template literal for writing markup in JavaScript.
 * This is a lightweight, zero-compile template system.
 * 
 * @module core/html
 */

/**
 * Tagged template literal for HTML
 * Handles array joining and basic sanitization (extensible)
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
        // Render everything else as string
        else {
            result += value;
        }
    });

    result += strings[strings.length - 1];
    return result;
}

/**
 * Base layout wrapper for pages
 * Ensures correct HTML structure and style injection
 */
export function Layout({ title = 'AfriCode App', children }) {
    return html`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="stylesheet" href="/styles/africanity.css">
    <script type="module" src="/core/sdk.js"></script>
    <script type="module" src="/components/index.js"></script>
</head>
<body>
    ${children}
</body>
</html>
    `;
}

export default { html, Layout };
