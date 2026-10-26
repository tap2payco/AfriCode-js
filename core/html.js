/**
 * AfriCode HTML Template Engine
 * Phase 2: Defined Rendering System
 *
 * @module core/html
 */

export class RawHtml {
  constructor(value) {
    this.value = value;
    this.__type = 'RawHtml';
    Object.freeze(this);
  }

  toString() {
    return this.value;
  }

  valueOf() {
    return this.value;
  }
}

// 🔒 Escape unsafe values
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// 🧠 Main rendering function
export const html = (strings, ...values) => {
  let result = '';

  for (let i = 0; i < strings.length; i++) {
    result += strings[i];

    if (i < values.length) {
      result += interpolateValue(values[i]);
    }
  }

  return new RawHtml(result);
};

/**
 * Render a complete HTML document.
 *
 * @param {Object}  [opts]
 * @param {string}  [opts.title]
 * @param {string|RawHtml} [opts.meta]       Extra <head> content
 * @param {string}  [opts.stylesheet]        '' to omit
 * @param {string}  [opts.script]            Client SDK URL; '' to omit.
 *   Must point at the BUNDLED build. The raw core/sdk.js reaches bare
 *   specifiers (zod, via validation.js) that no browser can resolve, so a
 *   page loading it reports "Failed to resolve module specifier" and stops
 *   registering components partway through. dist/ has them inlined and ships
 *   in the package.
 * @param {string|RawHtml} [opts.children]
 * @returns {RawHtml}
 */
export function Layout({
  title = 'AfriCode App',
  meta = '',
  stylesheet = '/styles/africanity.css',
  script = '/node_modules/@africode/core/dist/africode.js',
  children,
} = {}) {
  return html`<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title}</title>
        ${meta} ${stylesheet ? html`<link rel="stylesheet" href="${stylesheet}" />` : ''}
        ${script ? html`<script type="module" src="${script}"></script>` : ''}
      </head>
      <body>
        ${children}
      </body>
    </html>`;
}

function interpolateValue(value) {
  if (value instanceof RawHtml) {
    return value.toString();
  }

  if (Array.isArray(value)) {
    return value.map(interpolateValue).join('');
  }

  if (value === null || value === undefined || value === false) {
    return '';
  }

  if (value === true) {
    return 'true';
  }

  return escapeHtml(value);
}
