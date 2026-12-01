import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { PLACEHOLDER_SITE_URL } from './src/config/placeholder-hosts.ts';
import { SHOW_ARTICLES } from './src/config/features.ts';
import { buildKitZip } from './scripts/build-kit-zip.mjs';
import siteHeadersIntegration from './src/lib/site-headers/integration.mjs';

// Regenerates the starter-kit download ZIP (public/downloads/starterkit-kit.zip)
// on every `npm run build`. MUST use `astro:build:start` (fires before Astro's
// public/ → dist/ static-asset copy) rather than `astro:build:done` (fires
// after it) — the latter would leave the regenerated ZIP in public/downloads/
// but absent from dist/downloads/ for that build, a silent one-build-stale gap.
// buildKitZip() itself no-ops (logs + returns) when the monorepo theme source
// is unreachable (the Phase-8 standalone-extraction case), so this hook never
// throws on a missing theme source — only on a genuine build failure while the
// theme source IS present. In that standalone case the COMMITTED
// public/downloads/starterkit-kit.zip is what ships (it is tracked in this
// repo; refresh it with `npm run build:kit` in the monorepo working tree and
// commit the result). See scripts/build-kit-zip.mjs for the full contract.
const buildKitZipIntegration = {
  name: 'build-kit-zip',
  hooks: {
    'astro:build:start': async () => {
      await buildKitZip();
    },
  },
};

// https://astro.build/config
export default defineConfig({
  integrations: [
    buildKitZipIntegration,
    // Runs at `astro:build:done` (after the public/ -> dist/ copy), unlike the kit hook above; it edits dist/_headers.
    siteHeadersIntegration(),
    // @astrojs/sitemap@^3.7.4 (ms-7-2). `filter` leaves two routes out of the
    // emitted sitemap-index.xml.
    //   1. The article route. It follows the SAME SHOW_ARTICLES flag
    //      (src/config/features.ts) that gates every other article surface, so
    //      flipping that one constant also puts the article route into the
    //      sitemap (ms-review-full M2). While the flag is false, the hidden,
    //      unlinked, noindex `/article/` route (src/pages/article.astro) stays
    //      reachable by direct URL, just not advertised to crawlers.
    //   2. `/contact/thanks/` (gl-4-2), the contact form's success page. It is
    //      noindex and only meaningful after a submission, so it is never
    //      advertised. `/contact/` itself stays in the sitemap as a normal page.
    // Each match is on the parsed URL's pathname (not a substring of the whole
    // URL): `/article/` is a prefix match, so it cannot also catch an unrelated
    // path such as a future `/articles/<slug>` collection, and `/contact/thanks/`
    // is an exact match, so it cannot catch `/contact/`. `page` is the full
    // absolute URL (built from `site`), hence `new URL(page).pathname`. The
    // option shape is verified against the installed package's
    // dist/index.d.ts (SitemapOptions.filter?(page: string): boolean) - not
    // assumed from memory. `site` (set below) is required for this
    // integration to emit anything; it already resolves via SITE_URL /
    // PLACEHOLDER_SITE_URL.
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        return pathname !== '/contact/thanks/' && (SHOW_ARTICLES || !pathname.startsWith('/article/'));
      },
    }),
  ],
  // Single swap point for the site's own domain: unset in dev/CI, so
  // `Astro.site` (BaseLayout's canonical/OG source) still resolves to an
  // obviously-placeholder URL. Set SITE_URL once the real domain is bought.
  // The placeholder fallback is the SHARED `PLACEHOLDER_SITE_URL` literal
  // (src/config/placeholder-hosts.ts), the same value src/config/urls.ts's
  // `siteUrl` falls back to, so the two surfaces cannot drift. Note the env
  // read differs by context: `process.env` here (Node/build), `import.meta.env`
  // in urls.ts (Astro/Vite) — only the fallback literal is shared.
  site: process.env.SITE_URL ?? PLACEHOLDER_SITE_URL,
  // @tailwindcss/vite processes global.css's `@import "tailwindcss"` and
  // `@theme` block (same plugin playground/astro.config.mjs wires for the
  // identical Tailwind v4 idiom) so the token-derived utilities actually
  // compile during `astro build`, not just parse as inert CSS.
  vite: {
    plugins: [tailwindcss()],
  },
  // Astro Fonts API (astro:assets `<Font>` — see BaseLayout.astro) with the
  // Fontsource provider self-hosts both brand typefaces at build time: the
  // font files are downloaded once during `astro build`/`astro dev` (cached
  // under node_modules/.astro) and served from this site's own origin, with
  // no runtime request to fonts.googleapis.com/fonts.gstatic.com. Each
  // family's `weights: ['400 700']` is the variable-range form (a single
  // string spanning the weight axis, not a list of discrete weights) —
  // verified against the installed astro@7.3.5 source: unifont's fontsource
  // provider (node_modules/unifont/dist/index.mjs) treats an input weight
  // containing a space as a variable-axis range and fetches ONE variable
  // woff2 per style covering that whole range, rather than one file per
  // discrete weight. `cssVariable` is the custom property global.css points
  // `--sek-font-family-display`/`--sek-font-family-body` at.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Bitter',
      cssVariable: '--font-bitter',
      weights: ['400 700'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Manrope',
      cssVariable: '--font-manrope',
      weights: ['400 700'],
    },
  ],
});
