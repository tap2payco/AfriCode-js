/**
 * Component Registry (Islands Map)
 *
 * All AfriCode components, including the native UI kit (`af-ui-*`),
 * dashboard widgets (`af-dashboard-*`), and website/system helpers,
 * ship together from the same @africode/core package.
 * This keeps theme, styles, registry, and versioning unified.
 *
 * Instead of statically importing all components (monolithic bundle),
 * we export a map for lazy hydration.
 */

export { AfriCodeComponent } from './base.js';
export { AfriErrorBoundary } from './error-boundary.js';

// UI Kit Components
export { AfriUIButton } from './ui-button.js';
export { AfriUICard } from './ui-card.js';
export { AfriUIInput } from './ui-input.js';
export { AfriUIBadge } from './ui-badge.js';
export { AfriUISwitch } from './ui-switch.js';
export { AfriUISelect } from './ui-select.js';
export { AfriUITextarea } from './ui-textarea.js';
export { AfriUIChip } from './ui-chip.js';
export { AfriUITag } from './ui-tag.js';
export { AfriUIAvatar } from './ui-avatar.js';
export { AfriUIProgressRing } from './ui-progress-ring.js';
export { AfriUITooltip } from './ui-tooltip.js';
export { AfriUIPopover } from './ui-popover.js';
export { AfriUITabs } from './ui-tabs.js';
export { AfriUITable } from './ui-table.js';
export { AfriUIStat } from './ui-stat.js';
export { AfriFooter } from './footer.js';
export { AfriBreadcrumb } from './breadcrumb.js';
export { AfriFeatureGrid } from './feature-grid.js';
export { AfriPricingCard } from './pricing-card.js';
export { AfriTestimonial } from './testimonial.js';
export { AfriDashboardShell } from './dashboard-shell.js';
export { AfriDashboardTopbar } from './dashboard-topbar.js';
export { AfriDashboardCard } from './dashboard-card.js';
export { AfriDashboardMetric } from './dashboard-metric.js';
export { AfriDashboardActivityList } from './dashboard-activity-list.js';
export { AfriAuthForm } from './auth-form.js';
export { AfriKycUpload } from './kyc-upload.js';
export { AfriWalletBalance } from './wallet-balance.js';
export { AfriTransactionLedger } from './transaction-ledger.js';
export { AfriNavDrawer } from './nav-drawer.js';

// Map of Tag Name -> Dynamic Import
export const componentMap = {
  // Core UI
  'af-button': () => import('./button.js'),
  'af-card': () => import('./card.js'),
  'af-navbar': () => import('./navbar.js'),
  'af-input': () => import('./input.js'),
  'af-alert': () => import('./alert.js'),
  'af-grid': () => import('./grid.js'),
  'af-section': () => import('./section.js'),
  'af-icon': () => import('./icon.js'),

  // AfriCode UI Kit
  'af-ui-button': () => import('./ui-button.js'),
  'af-ui-card': () => import('./ui-card.js'),
  'af-ui-input': () => import('./ui-input.js'),
  'af-ui-badge': () => import('./ui-badge.js'),
  'af-ui-switch': () => import('./ui-switch.js'),
  'af-ui-select': () => import('./ui-select.js'),
  'af-ui-textarea': () => import('./ui-textarea.js'),
  'af-ui-chip': () => import('./ui-chip.js'),
  'af-ui-tag': () => import('./ui-tag.js'),
  'af-ui-avatar': () => import('./ui-avatar.js'),
  'af-ui-progress-ring': () => import('./ui-progress-ring.js'),
  'af-ui-tooltip': () => import('./ui-tooltip.js'),
  'af-ui-popover': () => import('./ui-popover.js'),
  'af-ui-tabs': () => import('./ui-tabs.js'),
  'af-ui-table': () => import('./ui-table.js'),
  'af-ui-stat': () => import('./ui-stat.js'),
  'af-footer': () => import('./footer.js'),
  'af-breadcrumb': () => import('./breadcrumb.js'),
  'af-feature-grid': () => import('./feature-grid.js'),
  'af-pricing-card': () => import('./pricing-card.js'),
  'af-testimonial': () => import('./testimonial.js'),
  'af-dashboard-shell': () => import('./dashboard-shell.js'),
  'af-dashboard-topbar': () => import('./dashboard-topbar.js'),
  'af-dashboard-card': () => import('./dashboard-card.js'),
  'af-dashboard-metric': () => import('./dashboard-metric.js'),
  'af-dashboard-activity-list': () => import('./dashboard-activity-list.js'),

  // Enterprise
  'af-accordion': () => import('./accordion.js'),
  'af-hero': () => import('./hero.js'),
  'af-table': () => import('./table.js'),
  'af-modal': () => import('./modal.js'),
  'af-tabs': () => import('./tabs.js'),
  'af-sidebar': () => import('./sidebar.js'),
  'af-dropdown': () => import('./dropdown.js'),
  'af-select': () => import('./select.js'),
  'af-form': () => import('./form.js'),
  'af-tooltip': () => import('./tooltip.js'),
  'af-toast': () => import('./toast.js'),

  // Feedback & Display
  'af-badge': () => import('./badge.js'),
  'af-avatar': () => import('./avatar.js'),
  'af-progress': () => import('./progress.js'),
  'af-loader': () => import('./loader.js'),
  'af-skeleton': () => import('./skeleton.js'),
  'af-divider': () => import('./divider.js'),

  // Cultural
  'af-kanga-card': () => import('./kanga-card.js'),
  'af-cultural-card': () => import('./cultural-card.js'),
  'af-pattern-showcase': () => import('./pattern-showcase.js'),
  'af-language-switcher': () => import('./language-switcher.js'),

  // Auth
  'af-auth': () => import('./auth.js'),
  'af-auth-form': () => import('./auth-form.js'),
  'af-kyc-upload': () => import('./kyc-upload.js'),
  'af-wallet-balance': () => import('./wallet-balance.js'),
  'af-transaction-ledger': () => import('./transaction-ledger.js'),
  'af-nav-drawer': () => import('./nav-drawer.js'),

  // Theming
  'af-theme-toggle': () => import('./theme-toggle.js'),

  // Marketing / content sections
  'af-cta-banner': () => import('./cta-banner.js'),
  'af-faq-accordion': () => import('./faq-accordion.js'),
  'af-team-grid': () => import('./team-grid.js'),
  'af-newsletter-signup': () => import('./newsletter-signup.js'),
  'af-contact-form': () => import('./contact-form.js'),
  'af-cookie-consent': () => import('./cookie-consent.js'),
  'af-code-block': () => import('./code-block.js'),
  'af-gallery': () => import('./gallery.js'),
  'af-carousel': () => import('./carousel.js'),
  'af-video-player': () => import('./video-player.js'),

  // Commerce
  'af-product-card': () => import('./product-card.js'),
  'af-cart-drawer': () => import('./cart-drawer.js'),

  // Data entry & navigation
  'af-search-box': () => import('./search-box.js'),
  'af-filter-bar': () => import('./filter-bar.js'),
  'af-pagination': () => import('./pagination.js'),
  'af-stepper': () => import('./stepper.js'),
  'af-file-uploader': () => import('./file-uploader.js'),
  'af-simple-chart': () => import('./simple-chart.js'),

  // Interop
  'af-motion': () => import('./motion.js'),
  'af-react': () => import('./react.js'),
};

export default componentMap;
