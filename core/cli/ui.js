/**
 * AfriCode CLI UI Utilities
 */

export const colors = {
  green: '\x1b[32m',
  gold: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
};

export function logo() {
  console.log(`
${colors.gold}╔═══════════════════════════════════════╗
║                                       ║
║   ${colors.green}█████╗ ███████╗██████╗ ██╗${colors.gold}          ║
║   ${colors.green}██╔══██╗██╔════╝██╔══██╗██║${colors.gold}          ║
║   ${colors.green}███████║█████╗  ██████╔╝██║${colors.gold}          ║
║   ${colors.green}██╔══██║██╔══╝  ██╔══██╗██║${colors.gold}          ║
║   ${colors.green}██║  ██║██║     ██║  ██║██║${colors.gold}          ║
║   ${colors.green}╚═╝  ╚═╝╚═╝     ╚═╝  ╚═╝╚═╝${colors.gold}          ║
║                                       ║
║   ${colors.reset}The Rhythmic Web Framework${colors.gold}          ║
╚═══════════════════════════════════════╝${colors.reset}
  `);
}

export function help() {
  logo();
  console.log(`
${colors.bold}Usage:${colors.reset}
  bun run ./bin/africode.js <command> [options]

${colors.bold}Quick start:${colors.reset}
  ${colors.green}bun install${colors.reset}
  ${colors.green}bun run ./bin/africode.js create my-app${colors.reset}
  ${colors.green}cd my-app${colors.reset}
  ${colors.green}bun install${colors.reset}
  ${colors.green}bun run ./bin/africode.js dev${colors.reset}

${colors.bold}Commands:${colors.reset}
  ${colors.green}dev${colors.reset}       Start development server (localhost, hot reload)
  ${colors.green}start${colors.reset}     Run in production: PORT/HOST, JSON logs, /healthz, graceful shutdown
  ${colors.green}build${colors.reset}     Create production build
  ${colors.green}add${colors.reset}       Add a component (e.g., bun run ./bin/africode.js add sidebar)
  ${colors.green}create${colors.reset}    Create a new project (use --template starter, tailwind, react, or 3d)
  ${colors.green}migrate${colors.reset}   Run database migrations
  ${colors.green}lint${colors.reset}      Check project files for lint errors
  ${colors.green}audit${colors.reset}     Audit project structure and framework usage
  ${colors.green}test${colors.reset}      Run the project test suite
  ${colors.green}help${colors.reset}      Show this help message

${colors.gold}Powered by the rhythm of the continent.${colors.reset}
  `);
}
