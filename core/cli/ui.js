/**
 * AfriCode CLI UI Utilities
 */

export const colors = {
    green: '\x1b[32m',
    gold: '\x1b[33m',
    blue: '\x1b[34m',
    red: '\x1b[31m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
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
  africode <command> [options]

${colors.bold}Commands:${colors.reset}
  ${colors.green}dev${colors.reset}       Start development server
  ${colors.green}build${colors.reset}     Create production build
  ${colors.green}add${colors.reset}       Add a component (e.g., africode add sidebar)
  ${colors.green}new${colors.reset}       Create a new project (options: --template 3d)
  ${colors.green}migrate${colors.reset}   Run database migrations
  ${colors.green}help${colors.reset}      Show this help message

${colors.gold}Powered by the rhythm of the continent.${colors.reset}
  `);
}
