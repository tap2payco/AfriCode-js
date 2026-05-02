#!/usr/bin/env bun

/**
 * Component Schema Generator
 * Generates COMPONENT_SCHEMA.json from component files
 * Run with: bun run scripts/generate-component-schema.js
 */

import { readdirSync, readFileSync, writeFileSync } from 'fs';
import { join, extname } from 'path';

const COMPONENTS_DIR = 'components';
const OUTPUT_FILE = 'COMPONENT_SCHEMA.json';

function parseComponentFile(filePath) {
  const content = readFileSync(filePath, 'utf8');
  const fileName = filePath.split('/').pop().replace('.js', '');

  // Extract class name
  const classMatch = content.match(/export class (\w+)/);
  const className = classMatch ? classMatch[1] : fileName.charAt(0).toUpperCase() + fileName.slice(1) + 'Component';

  // Extract observed attributes
  const attrMatch = content.match(/observedAttributes\(\) \{\s*return \[([^\]]+)\]/);
  const attributes = attrMatch ? attrMatch[1].split(',').map(attr => attr.trim().replace(/['"]/g, '')) : [];

  // Generate tag name
  const tagName = `af-${fileName.replace(/([A-Z])/g, '-$1').toLowerCase()}`;

  // Basic schema structure
  const component = {
    tagName,
    filePath,
    slots: ["default"], // Default slot
    attributes: {},
    events: [],
    cssCustomProperties: [],
    example: `<${tagName}></${tagName}>`,
    securityNotes: "Sanitizes slot content"
  };

  // Add attributes
  attributes.forEach(attr => {
    component.attributes[attr] = { type: "string" };
  });

  // Add common events
  if (attributes.includes('disabled') || attributes.includes('loading')) {
    component.events.push({ name: "click", detail: { type: "object" } });
  }

  return component;
}

function generateSchema() {
  const componentFiles = readdirSync(COMPONENTS_DIR)
    .filter(file => extname(file) === '.js' && file !== 'index.js' && file !== 'base.js');

  const components = componentFiles.map(file => {
    const filePath = join(COMPONENTS_DIR, file);
    return parseComponentFile(filePath);
  });

  const schema = {
    version: "5.0.0",
    timestamp: new Date().toISOString(),
    components,
    forbiddenPatterns: [
      "eval()",
      "innerHTML = userInput",
      "fetch without CORS headers",
      "localStorage for sensitive data"
    ]
  };

  writeFileSync(OUTPUT_FILE, JSON.stringify(schema, null, 2));
  console.log(`✅ Generated ${OUTPUT_FILE} with ${components.length} components`);
}

generateSchema();