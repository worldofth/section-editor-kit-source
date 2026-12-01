// Docs-site counterpart of marketing-site/src/config/features.ts's PLUGIN_SOURCE.
// The analytics mount (components/Head.astro) reads these two constants and the
// copied module (lib/analytics) uses them to label outbound plugin clicks.
//
// PLUGIN_SOURCE stays 'github' after the wp.org listing. Spec D11: once the
// plugin is listed, GitHub is referenced only from the docs site, so the docs
// site keeps linking the GitHub release (getting-started/download.mdx) while the
// marketing site flips to 'wporg'. Do not flip this with the marketing switch.
//
// PLUGIN_RELEASE_URL is the release asset URL the Download page links; keep it
// equal to that link.
export const PLUGIN_SOURCE: 'github' | 'wporg' = 'github';

export const PLUGIN_RELEASE_URL =
  'https://github.com/worldofth/section-editor-kit/releases/latest/download/section-editor-kit.zip';

/** Host of the release link (`github.com`), compared against clicked anchors. */
export const PLUGIN_HOST = new URL(PLUGIN_RELEASE_URL).host;
