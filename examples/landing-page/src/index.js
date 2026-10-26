/**
 * Browser entry for the Njia landing page.
 *
 * init() registers AfriCode's component map for lazy island hydration: the 33
 * components exported statically from components/index.js self-register on
 * import, and the remaining ~60 upgrade as they scroll into view. Without
 * this call, only the eagerly-exported components get a shadow root.
 */

import { init } from 'africode';

init();

const STORAGE_KEY = 'njia-theme';

try {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    document.documentElement.dataset.theme = stored;
  }
} catch {
  // Private mode or blocked storage: keep the server-rendered theme.
}

document.addEventListener('af-theme-change', (event) => {
  try {
    localStorage.setItem(STORAGE_KEY, event.detail?.theme ?? 'dark');
  } catch {
    // Non-fatal: the toggle still works for this page view.
  }
});
