/**
 * Islands Architecture Hydration Engine
 *
 * Efficiently loads component JavaScript only when elements are visible.
 * This enables the "0 KB JS" baseline for initial views.
 *
 * @module core/hydration
 */

/**
 * Hydrate components based on visibility
 * @param {Object} componentMap - Map of tag names to dynamic import functions
 */
export function hydrate(componentMap) {
  if (typeof window === 'undefined') {
    return;
  }
  if (!('IntersectionObserver' in window)) {
    // Fallback for ancient browsers: load everything immediately
    Object.values(componentMap).forEach((load) => load());
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const tag = entry.target.tagName.toLowerCase();
          const load = componentMap[tag];

          if (load) {
            console.log(`🏝️ Hydrating Island: <${tag}>`);
            load()
              .then(() => {
                // Optimally, we could stop observing *all* of this tag type since definition is global
                // But for simplicity, we just unobserve this one.
                // The custom element upgrade happens automatically.

                // Remove from map to prevent double-loading attempts (though imports are cached)
                delete componentMap[tag];
              })
              .catch((err) => console.error(`Failed to hydrate <${tag}>`, err));
          }

          // Stop observing this element regardless
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '50px 0px' }
  ); // Pre-load 50px before view

  // Observe all registered tags locally
  Object.keys(componentMap).forEach((tag) => {
    document.querySelectorAll(tag).forEach((el) => observer.observe(el));
  });

  observeAddedNodes(componentMap, observer);
}

/**
 * Hydrate components that appear after the initial pass.
 *
 * The scan above only sees elements present when hydrate() runs, so a tag that
 * first appears later — the usual case when a list is built from an API
 * response — was never loaded and its elements stayed inert, silently: no
 * console error, no failed request. Once a tag's module has run,
 * customElements upgrades further instances of it automatically, so this only
 * has to catch tags still waiting in the map.
 *
 * @param {Object} componentMap
 * @param {IntersectionObserver} observer
 */
function observeAddedNodes(componentMap, observer) {
  if (typeof MutationObserver === 'undefined') {
    return;
  }

  const root = document.body || document.documentElement;
  if (!root) {
    return;
  }

  const consider = (el) => {
    const tag = el.tagName && el.tagName.toLowerCase();
    // A tag removed from the map is already loaded and upgrades by itself.
    if (tag && componentMap[tag]) {
      observer.observe(el);
    }
  };

  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) {
          continue;
        }
        consider(node);
        // The added node may be a wrapper around the components.
        if (typeof node.querySelectorAll === 'function') {
          node.querySelectorAll('*').forEach(consider);
        }
      }
    }
  }).observe(root, { childList: true, subtree: true });
}
