import type { APIRoute } from 'astro';

// robots.txt as an ENDPOINT, not a static `public/robots.txt` file (ms-7-2
// deviation from the plan's literal "static public/robots.txt" wording — see
// generator-result handoff). A static file would have to hardcode the
// `Sitemap:` directive's absolute URL; this site's single-swap-point
// principle (astro.config.mjs's `site`, src/config/urls.ts's `siteUrl`) means
// nothing hardcodes the domain anywhere. `Astro.site` is the same source
// BaseLayout.astro derives the canonical/OG URLs from, so this endpoint
// stays byte-consistent with the rest of the site's domain handling without
// its own import of urls.ts.
//
// `/article` (src/pages/article.astro) is intentionally NOT disallowed here:
// it is already `noindex` (BaseLayout's `noindex` prop, driven by
// SHOW_ARTICLES — see src/config/features.ts) and excluded from the sitemap
// (astro.config.mjs's sitemap `filter`), so a crawler that discovers the URL
// by some other means is still welcome to fetch it; nothing the site wants
// indexed is disallowed.
export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL('sitemap-index.xml', site);

  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemapURL}\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain' },
  });
};
