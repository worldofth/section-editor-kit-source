/**
 * The single article-visibility toggle for the marketing site.
 *
 * Pre-launch, the Article route (src/pages/article.astro) and every surface
 * that references it stay hidden behind this one flag: the Home
 * ArticlesTeaser composition (src/pages/index.astro) and the How-it-works
 * MechanismSpine "Read the article" links
 * (src/components/sections/MechanismSpine.astro). Flipping this constant to
 * `true` is the only edit the later content spec needs - it reveals every
 * gated surface AND makes the Article route indexable (see BaseLayout's
 * `noindex` prop on src/pages/article.astro, set to `!SHOW_ARTICLES`) AND
 * lists it in the sitemap (astro.config.mjs imports this flag into the
 * @astrojs/sitemap `filter`, ms-review-full M2). One thing the flag does not
 * supply: src/pages/article.astro passes no `ogImage`, and BaseLayout emits
 * `og:image` only when one is passed, so an un-hidden article ships with no
 * share image until one is authored.
 *
 * Plain typed module - no framework imports - mirrors urls.ts's shape, so it
 * reads the same from Astro frontmatter and components.
 */
// Annotated `: boolean` (not left to infer the literal `false`) on purpose: a
// feature flag exists to be flipped, so it must read as a boolean, and the
// annotation keeps it robust against stricter tooling (e.g.
// `@typescript-eslint/no-unnecessary-condition`) that would otherwise flag
// `{SHOW_ARTICLES && …}` as always-false / `!SHOW_ARTICLES` as always-true
// under the narrowed literal type.
export const SHOW_ARTICLES: boolean = false;

/**
 * Where the free plugin is downloaded from today: `'github'` (the latest
 * GitHub release, `section-editor-kit.zip`) or `'wporg'` (the WordPress.org
 * listing). Flip it to `'wporg'` when the WordPress.org listing exists.
 *
 * Every dependent copy branch is built and reviewed together with this value:
 * `pluginDownloadUrl` in src/config/urls.ts derives from it, and the download
 * copy on /starter-kit/, /compare/, /terms/ and the starter-kit hero carries
 * both a `'github'` and a `'wporg'` branch inline in the `.astro` files, so
 * the voice gate scans both. The analytics module also reports it as the
 * `source` property of `outbound_plugin_click`.
 */
// Annotated with the union (not left to infer the literal 'github') for the
// same reason as SHOW_ARTICLES: a narrowed literal would make the `'wporg'`
// branch dead code to the type checker and to stricter lint rules.
export const PLUGIN_SOURCE: 'github' | 'wporg' = 'github';

/**
 * Whether the paid tier (Section Editor Kit Pro) can be bought. While `false`,
 * the compare page shows "Coming soon" in place of both paid-tier buttons and
 * no page renders a checkout link. Flip it to `true` when Pro goes on sale:
 * the checkout link (`freemiumUrl` in src/config/urls.ts, set through
 * `FREEMIUM_URL`) then renders in its place.
 *
 * Every dependent copy branch is built and reviewed together with this value
 * (src/components/sections/CompareMatrix.astro and src/pages/compare.astro).
 */
// Annotated `: boolean` for the same reason as SHOW_ARTICLES above.
export const PRO_AVAILABLE: boolean = false;
