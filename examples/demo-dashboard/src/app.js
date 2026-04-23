/**
 * Demo Dashboard — Frontend Entry Point
 */
import './components/app-shell.js';

// Load pages
import './pages/dashboard.page.js';
import './pages/users.page.js';
import './pages/plugins.page.js';

// Initialize the app shell into the root
const root = document.getElementById('root');
const shell = document.createElement('app-shell');
root.appendChild(shell);

console.log('🌍 AfriCode Dashboard initialized successfully.');
