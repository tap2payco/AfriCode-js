/**
 * A2UI Component Metadata Extractor
 *
 * Single source of truth for turning a component's source into its A2UI
 * manifest entry. Both the build-time generator
 * (scripts/generate-component-schema.js) and the runtime
 * A2UISchemaManager use this, so the shipped COMPONENT_SCHEMA.json and the
 * runtime view of a component can no longer disagree.
 *
 * Everything here is recovered from the source by static analysis. Nothing is
 * invented: if a fact cannot be proven from the code it is omitted rather
 * than guessed, because an agent trusting a fabricated attribute is the exact
 * failure this manifest exists to prevent.
 *
 * @module core/a2ui-extract
 */

/**
 * Files in components/ that are infrastructure, not catalog entries.
 *
 * Deliberately short: anything that registers a custom element belongs in the
 * catalog, and extractComponentMetadata already returns null for files that
 * do not. base.js only *defines* registerComponent, it does not call it.
 */
export const NON_COMPONENT_FILES = ['index.js', 'base.js'];

/**
 * Read the keys of an object literal, ignoring keys of nested objects.
 *
 * A regex cannot do this: `{ info: { bg: '#fff' } }` would yield both `info`
 * and `bg`, so a variant list would be polluted with style-object keys.
 *
 * @param {string} source - Full file text
 * @param {number} openBraceIndex - Index of the literal's opening `{`
 * @returns {string[]|null} Top-level keys in order, or null if unbalanced
 */
export function topLevelKeys(source, openBraceIndex) {
  if (source[openBraceIndex] !== '{') {
    return null;
  }

  const keys = [];
  let depth = 0;
  let i = openBraceIndex;
  let keyStart = -1;
  let quote = null;

  while (i < source.length) {
    const ch = source[i];

    // Skip over string literals wholesale so braces inside them are ignored
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      i++;
      continue;
    }

    if (ch === '{') {
      depth++;
      if (depth === 1) {
        keyStart = i + 1;
      }
      i++;
      continue;
    }
    if (ch === '}') {
      depth--;
      if (depth === 0) {
        // Literal closed; capture a trailing key with no comma after it
        const tail = source.slice(keyStart, i);
        const m = /^\s*['"]?([\w-]+)['"]?\s*:/.exec(tail);
        if (m) {
          keys.push(m[1]);
        }
        return [...new Set(keys)];
      }
      i++;
      continue;
    }
    if (ch === ',' && depth === 1) {
      const segment = source.slice(keyStart, i);
      const m = /^\s*['"]?([\w-]+)['"]?\s*:/.exec(segment);
      if (m) {
        keys.push(m[1]);
      }
      keyStart = i + 1;
      i++;
      continue;
    }
    i++;
  }

  return null; // unbalanced
}

/**
 * Find the enum for an attribute by locating a lookup map indexed by the
 * variable the attribute was read into.
 *
 * Matches the convention used across the component set:
 *   const theme  = this.getAttribute('theme') || 'tanzania';
 *   const themes = { tanzania: {...}, maasai: {...} };
 *   const t      = themes[theme] || themes.tanzania;
 *
 * @param {string} source
 * @param {string} varName - Variable holding the attribute value
 * @param {string} fallback - The attribute's default value
 * @returns {string[]|null} Allowed values, or null when not provable
 */
function enumForVariable(source, varName, fallback) {
  const mapDecl = new RegExp(`(?:const|let|var)\\s+(\\w+)\\s*=\\s*\\{`, 'g');
  let m;

  while ((m = mapDecl.exec(source)) !== null) {
    const mapName = m[1];
    const indexed = new RegExp(`\\b${mapName}\\s*\\[\\s*${varName}\\s*\\]`);
    if (!indexed.test(source)) {
      continue;
    }

    const keys = topLevelKeys(source, source.indexOf('{', m.index + m[0].length - 1));
    // Require the default to be one of the keys: that is what proves this map
    // enumerates the attribute rather than merely being indexed by it.
    if (keys && keys.length >= 2 && keys.includes(fallback)) {
      return keys;
    }
  }

  return null;
}

/**
 * Find the enum from CSS classes named after the attribute, e.g. a `variant`
 * attribute styled with `.variant-primary` / `.variant-ghost`.
 *
 * Only the prefixed form is used. Components that interpolate the bare value
 * (`class="card ${variant}"`) are skipped: there is no way to tell a variant
 * class from a structural one like `.card`, and guessing would put a value in
 * the manifest that the component does not actually support.
 *
 * @param {string} source
 * @param {string} attrName
 * @param {string} fallback
 * @returns {string[]|null}
 */
function enumFromCssClasses(source, attrName, fallback) {
  const values = new Set();
  const selector = new RegExp(`\\.${attrName}-([\\w]+)\\s*[{,:]`, 'g');
  let m;
  while ((m = selector.exec(source)) !== null) {
    values.add(m[1]);
  }
  if (values.size >= 2 && values.has(fallback)) {
    return [...values].sort();
  }
  return null;
}

/** Strip a JSDoc block down to a single readable sentence. */
function cleanDescription(block) {
  if (!block) {
    return '';
  }
  const text = block
    .replace(/^\/\*\*+/, '')
    .replace(/\*+\/$/, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\*\s?/, '').trim())
    .filter((line) => line && !line.startsWith('@'))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 300 ? `${text.slice(0, 297)}...` : text;
}

/**
 * Extract one component's manifest entry from its source.
 *
 * @param {string} filename - Bare filename, e.g. "button.js"
 * @param {string} content - The file's source text
 * @returns {Object|null} Manifest entry, or null if it registers no element
 */
export function extractComponentMetadata(filename, content) {
  // Read the tag from the actual registration. Deriving it from the filename
  // happens to agree today but would silently lie the moment the two diverge.
  const tagMatch = content.match(
    /(?:customElements\.define|registerComponent)\(\s*['"]([a-z0-9-]+)['"]/
  );
  if (!tagMatch) {
    return null;
  }
  const tagName = tagMatch[1];

  const classMatch = content.match(/export class (\w+)/);
  const className = classMatch ? classMatch[1] : null;

  const observed = [];
  const observedMatch = content.match(/observedAttributes\(\)\s*\{\s*return\s*\[([^\]]*)\]/);
  if (observedMatch) {
    for (const raw of observedMatch[1].split(',')) {
      const name = raw.trim().replace(/['"]/g, '');
      if (name) {
        observed.push(name);
      }
    }
  }

  /** @type {Record<string, any>} */
  const attributes = {};
  const ensure = (name) => (attributes[name] ??= {});

  for (const name of observed) {
    ensure(name).type = 'string';
  }

  // String attributes, with the default the component itself falls back to
  for (const m of content.matchAll(
    /(?:const|let|var)\s+(\w+)\s*=\s*this\.getAttribute\(\s*['"]([\w-]+)['"]\s*\)\s*\|\|\s*'([^']*)'/g
  )) {
    const [, varName, name, dflt] = m;
    const attr = ensure(name);
    attr.type = 'string';
    attr.default = dflt;
    // A default proves the attribute is optional. We never assert the
    // converse: `required: true` is not knowable from static analysis.
    attr.required = false;
    const values =
      enumForVariable(content, varName, dflt) || enumFromCssClasses(content, name, dflt);
    if (values) {
      attr.enum = values;
    }
  }

  // Attributes read without a fallback
  for (const m of content.matchAll(/this\.getAttribute\(\s*['"]([\w-]+)['"]\s*\)/g)) {
    const attr = ensure(m[1]);
    attr.type ??= 'string';
  }

  // Presence-only attributes are booleans, whether tested in JS...
  for (const m of content.matchAll(/this\.hasAttribute\(\s*['"]([\w-]+)['"]\s*\)/g)) {
    const attr = ensure(m[1]);
    if (attr.default === undefined) {
      attr.type = 'boolean';
      attr.default = false;
      attr.required = false;
    }
  }

  // ...or styled by presence alone, e.g. `:host([bordered]) .card { ... }`
  for (const m of content.matchAll(/:host\(\s*\[\s*([\w-]+)\s*\]\s*\)/g)) {
    const attr = ensure(m[1]);
    if (attr.default === undefined) {
      attr.type = 'boolean';
      attr.default = false;
      attr.required = false;
    }
  }

  const slots = [
    ...new Set([...content.matchAll(/<slot[^>]*name=['"]([^'"]+)['"]/g)].map((m) => m[1])),
  ];
  // A <slot> with no name is the default slot
  if (/<slot(?![^>]*\sname=)[^>]*>/.test(content)) {
    slots.unshift('default');
  }

  const events = [
    ...new Set([...content.matchAll(/new\s+CustomEvent\(\s*['"]([^'"]+)['"]/g)].map((m) => m[1])),
  ].map((name) => ({ name, detail: { type: 'object' } }));

  const cssCustomProperties = [
    ...new Set([...content.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1])),
  ].sort();

  // Example built from the component's own attribute defaults, so it is
  // copy-pasteable rather than an empty tag.
  const exampleAttrs = Object.entries(attributes)
    .filter(([, cfg]) => cfg.enum || (cfg.type === 'string' && cfg.default))
    .slice(0, 3)
    // Prefer the component's own default: it is the representative value
    .map(([name, cfg]) => `${name}="${cfg.default || (cfg.enum && cfg.enum[0]) || ''}"`)
    .join(' ');
  const openTag = exampleAttrs ? `<${tagName} ${exampleAttrs}>` : `<${tagName}>`;
  const example = slots.length ? `${openTag}Content</${tagName}>` : `${openTag}</${tagName}>`;

  // Only claim escaping where the component actually renders through the
  // `html` tagged template, which escapes interpolations.
  const usesHtmlHelper = /\bhtml`/.test(content);
  const securityNotes = usesHtmlHelper
    ? 'Renders via the html tagged template, which escapes interpolated values.'
    : 'Writes to shadowRoot.innerHTML directly; validate any value passed in as an attribute.';

  const jsdocMatch = content.match(/\/\*\*[\s\S]*?\*\//);

  return {
    tagName,
    className,
    filePath: `components/${filename}`,
    description: cleanDescription(jsdocMatch && jsdocMatch[0]),
    slots,
    attributes,
    events,
    cssCustomProperties,
    example,
    securityNotes,
  };
}

export default extractComponentMetadata;
