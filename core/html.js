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
 * @param {boolean} [opts.hydrate=true]      Call init() on the client.
 *   Loading the bundle only *exports* init(); it does not run it. Without the
 *   call, hydrate() never installs its IntersectionObserver, so only the
 *   components that self-register as a module side effect get a shadow root
 *   and the rest stay inert unknown elements. Pass false only if the page
 *   supplies its own entry module that calls init() itself.
 * @param {string|RawHtml} [opts.children]
 * @returns {RawHtml}
 */
export function Layout({
  title = 'AfriCode App',
  meta = '',
  stylesheet = '/styles/africanity.css',
  script = '/node_modules/@africode/core/dist/africode.js',
  hydrate = true,
  children,
} = {}) {
  return html`<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title}</title>
        ${meta} ${stylesheet ? html`<link rel="stylesheet" href="${stylesheet}" />` : ''}
        ${script ? clientBootstrap(script, hydrate) : ''}
      </head>
      <body>
        ${children}
      </body>
    </html>`;
}

/**
 * Build the <script> that loads the client runtime.
 *
 * With hydration on this emits a module body rather than a src attribute,
 * because the bundle exports init() without calling it. The URL cannot go
 * through the normal escaping path: script elements hold raw text, so an
 * escaped quote stays literally `&quot;` and breaks the module. It is
 * validated and wrapped instead.
 *
 * @param {string} src
 * @param {boolean} withHydration
 * @returns {RawHtml}
 */
function clientBootstrap(src, withHydration) {
  const url = String(src);

  if (!withHydration) {
    return html`<script type="module" src="${url}"></script>`;
  }

  // Refuse anything that could terminate the string, the script element or the
  // statement. These URLs come from application code, not request data, but a
  // silent break here produces a page whose components never upgrade.
  if (/["'`\\<>\s]/.test(url)) {
    throw new Error(
      `Layout(): script URL ${JSON.stringify(url)} cannot be inlined for hydration. ` +
        'Use a URL without quotes, backslashes, angle brackets or whitespace, ' +
        'or pass hydrate: false and bootstrap the client yourself.'
    );
  }

  return new RawHtml(`<script type="module">import { init } from "${url}"; init();</script>`);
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
