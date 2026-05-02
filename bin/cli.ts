#!/usr/bin/env bun
/**
 * AfriCode CLI v5.0.0 - Bun-Native Framework Tool
 * Autonomous application lifecycle management
 */

import '../core/shim.js';
import { help } from '../core/cli/ui.js';

const args = process.argv.slice(2);
const command = args[0];

async function run(): Promise<void> {
    switch (command) {
        case 'dev': {
            const { dev } = await import('../core/cli/commands/dev.js');
            await dev();
            break;
        }
        case 'build': {
            const { build } = await import('../core/cli/commands/build.js');
            await build();
            break;
        }
        case 'add': {
            const { addComponent } = await import('../core/cli/commands/add.js');
            await addComponent(args[1]);
            break;
        }
        case 'migrate': {
            const { runMigrations } = await import('../core/cli/migrator.js');
            await runMigrations();
            break;
        }
        case 'new':
        case 'create':
        case 'init': {
            if (args[1] === 'plugin') {
                const { createPlugin } = await import('../core/cli/commands/create-plugin.js');
                await createPlugin(args[2], args.slice(3));
            } else {
                const { createProject } = await import('./scaffold.js');
                await createProject(args[1]);
            }
            break;
        }
        case 'lint': {
            const { lint } = await import('../core/cli/commands/lint.js');
            await lint();
            break;
        }
        case 'audit': {
            const { audit } = await import('../core/cli/commands/audit.js');
            await audit();
            break;
        }
        case 'deploy': {
            const { deploy } = await import('../core/cli/commands/deploy.js');
            await deploy();
            break;
        }
        case 'generate': {
            if (args[1] === 'a2ui') {
                const { generateA2UISchema } = await import('../core/a2ui-schema-manager.js');
                await generateA2UISchema();
            } else if (args[1] === 'patterns') {
                const { generatePatterns } = await import('../core/patterns.js');
                await generatePatterns();
            }
            break;
        }
        case 'help':
        default: {
            help();
            break;
        }
    }
}

run().catch((error) => {
    console.error('CLI Error:', error.message);
    process.exit(1);
});