/**
 * The single external-URL surface for the marketing site.
 *
 * Every page, nav, footer, and CTA reads external URLs from here — never
 * hardcode an external URL anywhere else. Real values are one edit each
 * (set the matching env var; the literal below is only the placeholder
 * fallback used until the real destination is known). Placeholder hosts
 * deliberately use the `.invalid` TLD (RFC 2606) so an un-swapped default
 * is obviously wrong rather than silently pointing at a real-looking URL.
 *
 * Plain typed module — no framework imports — so it can be read from
 * Astro frontmatter, components, and (later) non-Astro build scripts alike.
 */

import { PLUGIN_SOURCE } from './features';
import { PLACEHOLDER_SITE_URL } from './placeholder-hosts';

/**
 * This site's own canonical base URL. Mirrors astro.config.mjs's `site`: both
 * fall back to the SAME shared `PLACEHOLDER_SITE_URL` literal so the un-swapped
 * default cannot drift between the config and page-level surfaces.
 *
 * Not consumed: in Astro context `Astro.site` is the canonical source, and
 * every site-URL consumer (canonical, OG, sitemap, robots) derives from it,
 * which shares this same fallback literal and the same SITE_URL env var, so
 * there is no drift. Kept as the spec's named `siteUrl` record entry (spec
 * Data Models) for any future non-Astro script that needs this base as a
 * plain string outside Astro's render context; do NOT remove it as dead code
 * (ms-3-review human decision).
 */
export const siteUrl: string = import.meta.env.SITE_URL ?? PLACEHOLDER_SITE_URL;

/** The Starlight docs site (separate deploy target, `docs-site/`). */
export const docsUrl: string = import.meta.env.DOCS_URL ?? 'https://docs.example.invalid';

/** The WordPress.org plugin directory listing. */
export const wpOrgUrl: string =
  import.meta.env.WP_ORG_URL ?? 'https://wordpress-org.example.invalid';

/** The public plugin repository (the free plugin's GitHub home). */
export const pluginRepoUrl = 'https://github.com/worldofth/section-editor-kit';

/** The public source snapshot (the repository the footer's "Source on GitHub" link opens). */
export const sourceRepoUrl = 'https://github.com/worldofth/section-editor-kit-source';

/**
 * Where every "download the plugin" link on this site points. Derived from
 * `PLUGIN_SOURCE` (src/config/features.ts): the stable latest-release asset
 * while the plugin is distributed from GitHub, the WordPress.org listing
 * (`wpOrgUrl`) once it is listed there. Annotated `: string` so neither branch
 * of the conditional narrows the type.
 */
export const pluginDownloadUrl: string =
  PLUGIN_SOURCE === 'github'
    ? `${pluginRepoUrl}/releases/latest/download/section-editor-kit.zip`
    : wpOrgUrl;

/**
 * The paid tier's checkout destination. Rendered only while `PRO_AVAILABLE`
 * (src/config/features.ts) is true; while Pro is "coming soon" no page links
 * to it.
 */
export const freemiumUrl: string =
  import.meta.env.FREEMIUM_URL ?? 'https://freemium.example.invalid';
