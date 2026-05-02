#!/usr/bin/env bun
/**
 * Generate A2UI Catalog Script
 * Creates the machine-readable grammar for AI agents
 */

import { A2uiSchemaManager } from '../core/a2ui-schema-manager.js';

async function generateCatalog() {
    console.log('🤖 Generating AfriCode A2UI Catalog...');

    try {
        const manager = new A2uiSchemaManager('./components');
        const catalog = await manager.generateManifest('./catalog.json');

        console.log('✅ Catalog generated successfully!');
        console.log(`📊 Components: ${catalog.components.length}`);
        console.log(`🎨 Patterns: ${Object.keys(catalog.patterns).length}`);
        console.log(`📋 Constraints: ${catalog.constraintRules.length}`);

        // Display ethnomathematical patterns
        console.log('\n🎭 Ethnomathematical Patterns:');
        Object.entries(catalog.patterns).forEach(([name, pattern]) => {
            console.log(`  • ${name}: ${pattern.algorithm} (${pattern.rules.length} rules)`);
        });

        console.log('\n💡 Usage Hints:');
        Object.entries(catalog.usageHints.components).forEach(([tag, hint]) => {
            console.log(`  • ${tag}: ${hint}`);
        });

    } catch (error) {
        console.error('❌ Catalog generation failed:', error.message);
        process.exit(1);
    }
}

generateCatalog();