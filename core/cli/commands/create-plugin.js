/**
 * AfriCode Plugin Scaffolder
 *
 * Generates a complete, testable, safe plugin project.
 * Usage: africode create plugin my-plugin [--minimal] [--with-tests] [--hook onRequest,onResponse]
 */
import { mkdir, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const ALLOWED_HOOKS = [
  'onConfigLoad',
  'onComponentRegister',
  'onRouteRegister',
  'onStateInit',
  'onServerStart',
  'onRequest',
  'onResponse',
  'onError',
  'onCliCommandRegister',
];

export async function createPlugin(pluginName, args = []) {
  if (!pluginName) {
    console.error('✗ Please provide a plugin name: africode create plugin my-plugin');
    process.exit(1);
  }

  const isMinimal = args.includes('--minimal');
  const withTests = args.includes('--with-tests') || !isMinimal;
  const hookFlagIdx = args.indexOf('--hook');
  const selectedHooks =
    hookFlagIdx > -1
      ? args[hookFlagIdx + 1]?.split(',').filter((h) => ALLOWED_HOOKS.includes(h)) || [
          'onRequest',
          'onResponse',
        ]
      : ['onConfigLoad', 'onRequest', 'onResponse'];

  const pluginDir = path.join(process.cwd(), pluginName);

  if (existsSync(pluginDir)) {
    console.error(`✗ Directory "${pluginName}" already exists`);
    process.exit(1);
  }

  console.log(`\n🔌 Scaffolding AfriCode Plugin: ${pluginName}\n`);

  // Create directory tree
  await mkdir(path.join(pluginDir, 'src', 'hooks'), { recursive: true });
  await mkdir(path.join(pluginDir, 'src', 'utils'), { recursive: true });
  if (withTests) {
    await mkdir(path.join(pluginDir, 'tests'), { recursive: true });
  }
  if (!isMinimal) {
    await mkdir(path.join(pluginDir, 'examples'), { recursive: true });
  }

  // --- package.json ---
  await writeFile(
    path.join(pluginDir, 'package.json'),
    JSON.stringify(
      {
        name: pluginName,
        version: '1.0.0',
        description: `AfriCode plugin: ${pluginName}`,
        type: 'module',
        main: 'index.js',
        scripts: {
          test: 'bun test',
        },
        keywords: ['africode', 'plugin', pluginName],
        license: 'MIT',
        peerDependencies: {
          africode: '^3.0.0',
        },
      },
      null,
      2
    )
  );

  // --- manifest.js ---
  await writeFile(
    path.join(pluginDir, 'src', 'manifest.js'),
    `export default {
  name: '${pluginName}',
  version: '1.0.0',
  compatibleWith: '^3.0.0',
  hooks: ${JSON.stringify(selectedHooks)},
  critical: false,
};
`
  );

  // --- Hook files ---
  for (const hook of selectedHooks) {
    await writeFile(
      path.join(pluginDir, 'src', 'hooks', `${hook}.js`),
      `/**
 * ${hook} handler for ${pluginName}
 */
export default async function ${hook}(ctx) {
  // Your plugin logic here
  ctx.logger?.info?.(\`[${pluginName}] ${hook} executed\`);
}
`
    );
  }

  // --- Logger util ---
  await writeFile(
    path.join(pluginDir, 'src', 'utils', 'logger.js'),
    `/**
 * Simple structured logger for ${pluginName}
 */
export const logger = {
  info: (msg) => console.log(\`[INFO] \${msg}\`),
  warn: (msg) => console.warn(\`[WARN] \${msg}\`),
  error: (msg) => console.error(\`[ERROR] \${msg}\`),
};
`
  );

  // --- index.js ---
  const hookImports = selectedHooks
    .map((h) => `import ${h} from './src/hooks/${h}.js';`)
    .join('\n');
  const hookEntries = selectedHooks.map((h) => `  ${h},`).join('\n');
  await writeFile(
    path.join(pluginDir, 'index.js'),
    `import manifest from './src/manifest.js';
${hookImports}

export default {
  manifest,
${hookEntries}
};
`
  );

  // --- plugin.config.js ---
  await writeFile(
    path.join(pluginDir, 'plugin.config.js'),
    `/**
 * Plugin configuration defaults.
 * These can be overridden by the host application's config.
 */
export default {
  enabled: true,
  logLevel: 'info',
};
`
  );

  // --- Tests ---
  if (withTests) {
    await writeFile(
      path.join(pluginDir, 'tests', 'plugin.test.js'),
      `import { describe, it, expect } from 'bun:test';
import plugin from '../index.js';

describe('${pluginName}', () => {
  it('should have a valid manifest', () => {
    expect(plugin.manifest).toBeDefined();
    expect(plugin.manifest.name).toBe('${pluginName}');
    expect(plugin.manifest.version).toBeDefined();
    expect(plugin.manifest.compatibleWith).toBeDefined();
  });

  it('should only declare allowed hooks', () => {
    const allowed = new Set([
      'onConfigLoad', 'onComponentRegister', 'onRouteRegister',
      'onStateInit', 'onServerStart', 'onRequest', 'onResponse',
      'onError', 'onCliCommandRegister',
    ]);
    for (const hook of plugin.manifest.hooks) {
      expect(allowed.has(hook)).toBe(true);
    }
  });

  it('should expose all declared hooks as functions', () => {
    for (const hook of plugin.manifest.hooks) {
      expect(typeof plugin[hook]).toBe('function');
    }
  });

  it('hooks should execute without throwing', async () => {
    const mockCtx = { logger: { info: () => {}, warn: () => {}, error: () => {} } };
    for (const hook of plugin.manifest.hooks) {
      await expect(plugin[hook](mockCtx)).resolves.toBeUndefined();
    }
  });
});
`
    );
  }

  // --- README.md ---
  await writeFile(
    path.join(pluginDir, 'README.md'),
    `# ${pluginName}

An AfriCode Framework plugin.

## What this plugin does

Describe your plugin's purpose here.

## Supported Hooks

${selectedHooks.map((h) => `- \`${h}\``).join('\n')}

## Install

\`\`\`bash
bun add ${pluginName}
\`\`\`

## Register

\`\`\`javascript
import plugin from '${pluginName}';

africode.plugins.register(plugin.manifest, plugin);
\`\`\`

## Configuration

Edit \`plugin.config.js\` to adjust defaults.

## Troubleshooting

- Ensure your AfriCode version satisfies \`${'^3.0.0'}\`
- Check that only valid hooks are declared in the manifest

## Compatibility

| AfriCode Version | Plugin Version |
|:---:|:---:|
| ^3.0.0 | 1.0.0 |
`
  );

  // --- Example usage ---
  if (!isMinimal) {
    await writeFile(
      path.join(pluginDir, 'examples', 'usage.js'),
      `/**
 * Example: registering ${pluginName} in an AfriCode app
 */
import { AfriPluginRegistry } from '@africode/core/core/plugins/index.js';
import plugin from '../index.js';

const registry = new AfriPluginRegistry();
registry.register(plugin.manifest, plugin);

// Simulate a hook emission
await registry.emit('onRequest', { req: {}, meta: {} });
console.log('Plugin executed successfully!');
`
    );
  }

  console.log(`✓ Created ${pluginName}/`);
  console.log(`  ├── package.json`);
  console.log(`  ├── index.js`);
  console.log(`  ├── plugin.config.js`);
  console.log(`  ├── README.md`);
  console.log(`  ├── src/`);
  console.log(`  │   ├── manifest.js`);
  console.log(`  │   ├── hooks/`);
  selectedHooks.forEach((h) => console.log(`  │   │   └── ${h}.js`));
  console.log(`  │   └── utils/logger.js`);
  if (withTests) {
    console.log(`  ├── tests/plugin.test.js`);
  }
  if (!isMinimal) {
    console.log(`  └── examples/usage.js`);
  }
  console.log(`\n🚀 Next steps:`);
  console.log(`  cd ${pluginName}`);
  console.log(`  bun test\n`);
}
