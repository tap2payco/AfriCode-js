#!/usr/bin/env bun

/**
 * Component Schema Generator
 *
 * Generates COMPONENT_SCHEMA.json — the A2UI manifest that AI agents read to
 * discover which components exist and how to call them.
 *
 * The extraction itself lives in core/a2ui-extract.js, shared with the runtime
 * A2UISchemaManager so the committed manifest and the runtime view cannot
 * disagree.
 *
 * Run with: bun run scripts/generate-component-schema.js
 */

import { readdirSync, readFileSync, writeFileSync } from 'fs';
import { join, extname } from 'path';
import { format, resolveConfig } from 'prettier';
import { extractComponentMetadata, NON_COMPONENT_FILES } from '../core/a2ui-extract.js';

// Track the real package version so the manifest cannot drift out of date
const { version: PKG_VERSION } = JSON.parse(readFileSync('package.json', 'utf8'));

const COMPONENTS_DIR = 'components';
const OUTPUT_FILE = 'COMPONENT_SCHEMA.json';

async function generateSchema() {
  const componentFiles = readdirSync(COMPONENTS_DIR)
    .filter((file) => extname(file) === '.js' && !NON_COMPONENT_FILES.includes(file))
    .sort();

  const components = [];
  const skipped = [];

  for (const file of componentFiles) {
    const content = readFileSync(join(COMPONENTS_DIR, file), 'utf8');
    const metadata = extractComponentMetadata(file, content);
    if (metadata) {
      components.push(metadata);
    } else {
      // No custom element registration: not something an agent can use
      skipped.push(file);
    }
  }

  const schema = {
    version: PKG_VERSION,
    // Deliberately no generation timestamp: it made every regeneration produce
    // a diff, so "is the manifest up to date?" could never be answered. Git
    // records when this file changed. Reproducible output is what lets
    // tests/unit/a2ui-extract.test.js assert the manifest matches the source.
    components,
    forbiddenPatterns: [
      'eval()',
      'innerHTML = userInput',
      'fetch without CORS headers',
      'localStorage for sensitive data',
    ],
  };

  // Format with prettier so the generator and the lint-staged pre-commit hook
  // agree. Writing raw JSON.stringify output meant the hook reformatted the
  // file and the next regeneration undid it, forever.
  const prettierConfig = await resolveConfig(OUTPUT_FILE);
  const json = await format(JSON.stringify(schema, null, 2), {
    ...prettierConfig,
    filepath: OUTPUT_FILE,
    parser: 'json',
  });
  writeFileSync(OUTPUT_FILE, json);

  // Report coverage so gaps are visible rather than silently shipped
  const attrs = components.flatMap((c) => Object.values(c.attributes));
  const withEnum = attrs.filter((a) => a.enum).length;
  const withDefault = attrs.filter((a) => a.default !== undefined).length;
  const booleans = attrs.filter((a) => a.type === 'boolean').length;

  console.log(`Wrote ${OUTPUT_FILE} (v${PKG_VERSION})`);
  console.log(`  components          ${components.length}`);
  console.log(`  attributes          ${attrs.length}`);
  console.log(`    with enum         ${withEnum}`);
  console.log(`    with default      ${withDefault}`);
  console.log(`    boolean           ${booleans}`);
  console.log(`  named/default slots ${components.reduce((n, c) => n + c.slots.length, 0)}`);
  console.log(`  events              ${components.reduce((n, c) => n + c.events.length, 0)}`);
  console.log(
    `  css custom props    ${components.reduce((n, c) => n + c.cssCustomProperties.length, 0)}`
  );
  if (skipped.length) {
    console.log(`  skipped (no custom element): ${skipped.join(', ')}`);
  }
}

await generateSchema();
