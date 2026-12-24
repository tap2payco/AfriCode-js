#!/usr/bin/env bun
/**
 * AfriCode CLI - Thin Wrapper
 */
import '../core/cli/require-bun.js';
import '../core/shim.js';
import { versionLine } from '../core/cli/runtime.js';
import { help } from '../core/cli/ui.js';

const args = process.argv.slice(2);
const command = args[0];

async function run() {
  switch (command) {
    case 'dev': {
      const { dev } = await import('../core/cli/commands/dev.js');
      await dev();
      break;
    }
    case 'start': {
      const { start } = await import('../core/cli/commands/start.js');
      await start();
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
    case 'user': {
      const { manageUser } = await import('../core/cli/commands/user.js');
      await manageUser(args.slice(1));
      break;
    }
    case 'new':
    case 'create':
    case 'init': {
      if (args[1] === 'plugin') {
        const { createPlugin } = await import('../core/cli/commands/create-plugin.js');
        await createPlugin(args[2], args.slice(3));
      } else {
        const { createProject } = await import('./create-africode.js');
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
    case 'test': {
      const { test } = await import('../core/cli/commands/test.js');
      await test();
      break;
    }
    case 'version':
    case '--version':
    case '-v':
      console.log(versionLine());
      break;
    case 'help':
    case '--help':
    case '-h':
      help();
      break;
    default:
      help();
  }
}

run().catch((err) => {
  console.error('Fatal Error:', err);
  process.exit(1);
});
