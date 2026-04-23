/**
 * AfriCode Add Component Command
 */
import { colors } from '../ui.js';

export async function addComponent(name) {
    if (!name) {
        console.log(`${colors.red}✗ Please specify a component name${colors.reset}`);
        return;
    }
    const components = {
        sidebar: 'af-sidebar',
        tooltip: 'af-tooltip',
        toast: 'af-toast',
        skeleton: 'af-skeleton',
        dropdown: 'af-dropdown'
    };
    if (!components[name]) {
        console.log(`${colors.red}✗ Unknown component: ${name}${colors.reset}`);
        return;
    }
    console.log(`${colors.green}✓ Component ${colors.gold}${components[name]}${colors.green} is available in AfriCode!${colors.reset}`);
}
