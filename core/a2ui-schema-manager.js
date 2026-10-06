/**
 * A2UI Schema Manager
 * Generates and validates component manifest for AI agent consumption
 *
 * This ensures AI agents only generate code using pre-approved, safe components
 * Prevents hallucination of raw HTML/JavaScript
 */

import fs from 'fs';
import path from 'path';
import { extractComponentMetadata, NON_COMPONENT_FILES } from './a2ui-extract.js';

// Read the real package version rather than hardcoding one. The previous
// literal said 5.0.0 while the package was twelve patch releases ahead.
const PKG_VERSION = JSON.parse(
  fs.readFileSync(new URL('../package.json', import.meta.url), 'utf-8')
).version;

export class A2UISchemaManager {
  constructor(componentDir = './components') {
    this.componentDir = componentDir;
    this.schema = {
      version: PKG_VERSION,
      timestamp: new Date().toISOString(),
      components: [],
      patterns: this.getEthnomathematicalPatterns(),
      forbiddenPatterns: [
        'eval()',
        'innerHTML = userInput',
        'fetch without CORS headers',
        'localStorage for sensitive data',
        'document.domain manipulation',
        'postMessage without origin check',
      ],
      constraintRules: [
        'All dynamic content must use Web Components',
        'No raw HTML generation outside of Shadow DOM',
        'All user input must be validated with schemas',
        'All network requests must include CORS headers',
        'All fintech operations must call compliance middleware',
        'All identity operations must use NIDA CIG endpoints',
        'All payments must be processed through TIPS',
        'All transactions must be logged for AML/FIU reporting',
      ],
    };
  }

  /**
   * Ethnomathematical pattern generation rules
   * Encodes African fractal geometry and cultural weaving algorithms
   */
  getEthnomathematicalPatterns() {
    return {
      kente: {
        name: 'Kente Weaving',
        algorithm: 'glide_reflection',
        parameters: {
          baseColor: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
          accentColor: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
          width: { type: 'number', min: 100, max: 1000 },
          height: { type: 'number', min: 100, max: 1000 },
          complexity: { type: 'number', min: 1, max: 5 },
        },
        rules: [
          'Use glide reflection symmetry (translation + reflection)',
          'Maintain golden ratio proportions',
          'Alternate colors in checkerboard pattern',
          'Apply fractal scaling for complexity levels',
        ],
        usage: 'Cultural textiles, ceremonial garments, digital art',
      },
      shuka: {
        name: 'Maasai Shuka Tartan',
        algorithm: 'strip_weaving',
        parameters: {
          primaryColor: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
          secondaryColor: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
          stripeWidth: { type: 'number', min: 5, max: 50 },
          pattern: { type: 'string', enum: ['horizontal', 'vertical', 'diagonal', 'plaid'] },
          borderWidth: { type: 'number', min: 1, max: 10 },
        },
        rules: [
          'Use strip weaving technique with color alternation',
          'Maintain consistent stripe proportions',
          'Apply border framing for cultural authenticity',
          'Use earthy color palettes (reds, blacks, whites)',
        ],
        usage: 'Traditional garments, cultural identity, modern fashion',
      },
      ndebele: {
        name: 'Ndebele Geometric Fractals',
        algorithm: 'recursive_geometry',
        parameters: {
          baseColor: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
          accentColors: {
            type: 'array',
            items: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
            maxItems: 4,
          },
          recursionDepth: { type: 'number', min: 1, max: 4 },
          symmetry: { type: 'string', enum: ['rotational', 'reflection', 'translational'] },
          scale: { type: 'number', min: 0.1, max: 2.0 },
        },
        rules: [
          'Apply recursive geometric subdivision',
          'Use rotational symmetry around center points',
          'Maintain fractal self-similarity at all scales',
          'Incorporate traditional Ndebele color symbolism',
        ],
        usage: 'Wall art, beadwork, architectural decoration, digital design',
      },
      kitenge: {
        name: 'Kitenge Floral Patterns',
        algorithm: 'organic_growth',
        parameters: {
          backgroundColor: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
          floralColors: {
            type: 'array',
            items: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
            minItems: 2,
            maxItems: 6,
          },
          density: { type: 'number', min: 0.1, max: 1.0 },
          scale: { type: 'number', min: 0.5, max: 2.0 },
          symmetry: { type: 'boolean', default: true },
        },
        rules: [
          'Use organic growth algorithms for natural forms',
          'Apply bilateral symmetry for traditional aesthetics',
          'Vary density for different fabric weights',
          'Maintain cultural color significance (greens, blues, earth tones)',
        ],
        usage: 'Textile printing, fashion design, home decor, cultural products',
      },
    };
  }

  /**
   * Scan components directory and extract metadata
   */
  async scanComponents() {
    const files = fs
      .readdirSync(this.componentDir)
      .filter((f) => f.endsWith('.js') && !f.startsWith('.') && !NON_COMPONENT_FILES.includes(f))
      .sort();

    for (const file of files) {
      const filePath = path.join(this.componentDir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const metadata = this.extractComponentMetadata(file, content);

      if (metadata) {
        this.schema.components.push(metadata);
      }
    }

    return this.schema;
  }

  /**
   * Extract component metadata from source code.
   *
   * Delegates to core/a2ui-extract.js, which the build-time generator also
   * uses. Keeping one implementation is deliberate: when this class had its
   * own copy, the two drifted and the committed COMPONENT_SCHEMA.json ended
   * up with less information than the runtime could actually see.
   *
   * @param {string} filename - Bare filename, e.g. "button.js"
   * @param {string} content - The file's source text
   * @returns {Object|null} Manifest entry, or null if it registers no element
   */
  extractComponentMetadata(filename, content) {
    return extractComponentMetadata(filename, content);
  }

  /**
   * Validate proposed HTML against schema
   * Ensures code only uses approved components
   */
  validateHTML(html) {
    const errors = [];
    const warnings = [];

    // Extract all custom elements used
    const componentMatches = [...html.matchAll(/<(af-[a-z0-9-]+)/g)];
    const usedComponents = new Set(componentMatches.map((m) => m[1]));

    // Check against approved components
    const approvedTags = this.schema.components.map((c) => c.tagName);
    for (const tag of usedComponents) {
      if (!approvedTags.includes(tag)) {
        errors.push(`Unknown component: <${tag}> — not in COMPONENT_SCHEMA`);
      }
    }

    // Check for forbidden patterns
    for (const pattern of this.schema.forbiddenPatterns) {
      if (pattern === 'eval()') {
        if (/eval\s*\(/i.test(html)) {
          errors.push('Forbidden: eval() detected');
        }
      } else if (pattern === 'innerHTML = userInput') {
        if (/innerHTML\s*=/i.test(html)) {
          warnings.push('Warning: innerHTML assignment detected — ensure content is sanitized');
        }
      }
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  /**
   * Generate and save the complete A2UI catalog
   */
  async generateManifest(outputPath = './catalog.json') {
    console.log('🤖 Generating A2UI component catalog...');

    // Scan components
    await this.scanComponents();

    // Add pattern generation hints
    // Hand-authored hints. These are filtered against the components that
    // actually exist before being written: a hint for a component that is
    // not in the package would tell an agent to emit a tag that does not
    // resolve, which is the exact hallucination this catalog prevents.
    const authoredHints = {
      'af-button': 'Use for primary/secondary actions, always include accessibility labels',
      'af-card': 'Use for content containers, supports cultural card variants',
      'af-form': 'Use for data collection, automatically validates with schemas',
      'af-cultural-card': 'Use for cultural content, supports pattern overlays',
      'af-kyc-upload': 'Use for identity document capture in KYC flows',
      'af-transaction-ledger': 'Use to list transactions; pair with AML/FIU logging',
      'af-wallet-balance': 'Use to display balances; reads from an endpoint attribute',
    };

    const knownTags = new Set(this.schema.components.map((c) => c.tagName));
    const componentHints = {};
    const orphanedHints = [];
    for (const [tag, hint] of Object.entries(authoredHints)) {
      if (knownTags.has(tag)) {
        componentHints[tag] = hint;
      } else {
        orphanedHints.push(tag);
      }
    }
    if (orphanedHints.length > 0) {
      console.warn(
        `[A2UI] Dropped usage hints for components that do not exist: ${orphanedHints.join(', ')}. ` +
          'Either add the component or remove the hint.'
      );
    }

    this.schema.usageHints = {
      components: componentHints,
      patterns: {
        kente: 'Use for formal/cultural contexts, high complexity for ceremonies',
        shuka: 'Use for traditional Maasai designs, earthy color palettes',
        ndebele: 'Use for geometric art, recursive depth for complexity',
        kitenge: 'Use for floral patterns, organic growth for natural feel',
      },
      constraints: [
        'Always use af-* components instead of raw HTML',
        'Validate all user input with schema rules',
        'Include cultural context in component selection',
        'Ensure fintech operations call compliance middleware',
        'Use appropriate ethnomathematical patterns for cultural authenticity',
      ],
    };

    // Save catalog
    fs.writeFileSync(outputPath, JSON.stringify(this.schema, null, 2));
    console.log(`✅ A2UI catalog generated: ${outputPath}`);

    return this.schema;
  }

  /**
   * Validate component props against the generated schema
   */
  validateComponent(tagName, props = {}) {
    const component = this.schema.components.find((c) => c.tagName === tagName);
    if (!component) {
      return { valid: false, error: `Component ${tagName} not found in schema` };
    }

    const errors = [];

    // Check required attributes
    for (const [attr, config] of Object.entries(component.attributes)) {
      if (config.required && !(attr in props)) {
        errors.push(`Missing required attribute: ${attr}`);
      }

      // Validate attribute value if needed
      if (attr in props && config.pattern) {
        const regex = new RegExp(config.pattern);
        if (!regex.test(props[attr])) {
          errors.push(`Attribute ${attr} does not match pattern: ${config.pattern}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Generate TypeScript type definitions for components
   */
  generateTypeDefinitions() {
    let defs = '// Auto-generated AfriCode Component Types\n\n';

    for (const component of this.schema.components) {
      defs += `export interface ${this.toCamelCase(component.tagName)}Props {\n`;

      for (const [attr, config] of Object.entries(component.attributes)) {
        const optional = !config.required ? '?' : '';
        defs += `  ${attr}${optional}: ${config.type};\n`;
      }

      defs += `}\n\n`;
    }

    return defs;
  }

  /**
   * Export schema to JSON file
   */
  async exportSchema(filePath = './COMPONENT_SCHEMA.json') {
    fs.writeFileSync(filePath, JSON.stringify(this.schema, null, 2));
    console.log(`✅ Component schema exported to ${filePath}`);
  }

  /**
   * Utility: Convert kebab-case to camelCase
   */
  toCamelCase(str) {
    return str.replace(/-./g, (x) => x[1].toUpperCase());
  }
}

export { A2UISchemaManager as A2uiSchemaManager };

/**
 * CLI Usage
 * node core/a2ui-schema-manager.js generate
 */
if (import.meta.main) {
  const manager = new A2UISchemaManager('./components');

  (async () => {
    await manager.scanComponents();
    await manager.exportSchema();
    console.log(`📋 Schema contains ${manager.schema.components.length} approved components`);
  })();
}

export default A2UISchemaManager;
