#!/usr/bin/env bun
/**
 * create-africode v5.0.0
 *
 * Scaffolds a new AfriCode project with autonomous lifecycle management
 * usage: bunx create-africode my-app
 *
 * @module bin/scaffold
 */

import { mkdir, writeFile, cp, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRAMEWORK_ROOT = path.resolve(__dirname, '..');

const colors = {
  green: '\x1b[32m',
  gold: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m'
};

export async function createProject(targetName?: string): Promise<void> {
  const projectName = targetName || 'africode-app';

  console.log(`
${colors.gold}╔═══════════════════════════════════════╗
║   ${colors.green}Creating AfriCode v5.0.0 Project${colors.gold}     ║
╚═══════════════════════════════════════╝${colors.reset}
`);

  const projectDir = path.join(process.cwd(), projectName);

  if (existsSync(projectDir)) {
    console.log(`${colors.red}✗ Directory "${projectName}" already exists${colors.reset}`);
    process.exit(1);
  }

  console.log(`${colors.dim}  Creating ${projectName}...${colors.reset}\n`);

  try {
    // 1. Create Project Root
    await mkdir(projectDir);

    // 2. Create package.json
    const packageJson = {
      "name": projectName,
      "version": "1.0.0",
      "description": `AfriCode v5.0.0 application - ${projectName}`,
      "type": "module",
      "scripts": {
        "dev": "bun run --hot src/server.ts",
        "build": "bun build src/server.ts --outdir dist",
        "start": "bun run dist/server.js",
        "test": "bun test",
        "lint": "eslint src --ext .ts,.tsx",
        "generate": "africode generate a2ui"
      },
      "dependencies": {
        "@africode/core": "^5.0.0"
      },
      "devDependencies": {
        "@types/bun": "latest",
        "eslint": "^9.0.0",
        "typescript": "^5.0.0"
      }
    };

    await writeFile(
      path.join(projectDir, 'package.json'),
      JSON.stringify(packageJson, null, 2)
    );

    // 3. Create src directory structure
    await mkdir(path.join(projectDir, 'src'), { recursive: true });
    await mkdir(path.join(projectDir, 'src', 'pages'), { recursive: true });
    await mkdir(path.join(projectDir, 'src', 'components'), { recursive: true });
    await mkdir(path.join(projectDir, 'src', 'core'), { recursive: true });
    await mkdir(path.join(projectDir, 'public'), { recursive: true });

    // 4. Create server.ts
    const serverContent = `#!/usr/bin/env bun
/**
 * ${projectName} - AfriCode v5.0.0 Server
 */

import { AfriCode } from '@africode/core';

const app = new AfriCode({
  port: 3000,
  pagesDir: 'src/pages',
  publicDir: 'public'
});

console.log('🚀 Starting ${projectName}...');
app.start();
`;

    await writeFile(path.join(projectDir, 'src', 'server.ts'), serverContent);

    // 5. Create index page
    const indexPage = `/**
 * Home Page - ${projectName}
 */

import { html } from '@africode/core';

export default function Home() {
  return html\`
    <af-app>
      <af-navbar>
        <h1 slot="brand">${projectName}</h1>
      </af-navbar>

      <main>
        <af-hero>
          <h1>Welcome to ${projectName}</h1>
          <p>Built with AfriCode v5.0.0</p>
          <af-button variant="primary" size="lg">Get Started</af-button>
        </af-hero>

        <af-section>
          <af-card>
            <h2>African-Centric Framework</h2>
            <p>Real-time performance with cultural patterns</p>
          </af-card>
        </af-section>
      </main>
    </af-app>
  \`;
}
`;

    await writeFile(path.join(projectDir, 'src', 'pages', 'index.ts'), indexPage);

    // 6. Create tsconfig.json
    const tsconfig = {
      "compilerOptions": {
        "target": "ES2022",
        "module": "ESNext",
        "moduleResolution": "bundler",
        "allowSyntheticDefaultImports": true,
        "esModuleInterop": true,
        "jsx": "react-jsx",
        "jsxImportSource": "@africode/core",
        "strict": true,
        "skipLibCheck": true,
        "forceConsistentCasingInFileNames": true,
        "resolveJsonModule": true,
        "isolatedModules": true,
        "noEmit": true,
        "types": ["bun-types"]
      },
      "include": ["src/**/*"],
      "exclude": ["node_modules", "dist"]
    };

    await writeFile(
      path.join(projectDir, 'tsconfig.json'),
      JSON.stringify(tsconfig, null, 2)
    );

    // 7. Create README
    const readme = `# ${projectName}

Built with AfriCode v5.0.0 - African-centric full-stack framework.

## Getting Started

\`\`\`bash
cd ${projectName}
bun install
bun run dev
\`\`\`

## Features

- ⚡ Bun runtime with 5ms startup
- 🎨 African cultural patterns
- 🔐 Fintech compliance (NIDA, TIPS)
- 🤖 AI-safe component system
- 📱 Real-time WebSocket support

## Scripts

- \`bun run dev\` - Start development server with hot reload
- \`bun run build\` - Build for production
- \`bun run start\` - Start production server
- \`bun run test\` - Run tests
- \`bun run generate\` - Generate A2UI schema
`;

    await writeFile(path.join(projectDir, 'README.md'), readme);

    console.log(`${colors.green}✓ Project "${projectName}" created successfully!${colors.reset}`);
    console.log(`\n${colors.blue}Next steps:${colors.reset}`);
    console.log(`  cd ${projectName}`);
    console.log(`  bun install`);
    console.log(`  bun run dev`);
    console.log(`\n${colors.dim}Happy coding with AfriCode! 🇹🇿${colors.reset}`);

  } catch (error) {
    console.error(`${colors.red}✗ Failed to create project: ${error.message}${colors.reset}`);
    process.exit(1);
  }
}

// CLI runner
if (import.meta.main) {
  const projectName = process.argv[2];
  createProject(projectName);
}