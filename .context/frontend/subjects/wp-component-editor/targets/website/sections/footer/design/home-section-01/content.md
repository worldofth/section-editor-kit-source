# Content — F1 Footer / exit band (home instance)

The grounded copy the footer carries. The chrome is shared across all five pages; the secondary
link-set is the per-page variation point (the component's `links` named slot). Below is home's
instance, grounded in the home `content-hierarchy.md` block 7 (secondary routes / footer CTAs) and
the target `sitemap.md` user-flow exits.

## Wordmark

Section Editor Kit

## Secondary links (home instance — projected into the `links` slot)

- Compare free and paid — routes to the Compare page (which carries the plugin-only download links out
  to wp.org and freemium)
- Read the docs — routes to the external Starlight docs subdomain

## Repeat CTA (shared chrome)

Get the starter kit — the site-wide primary door, repeated at the foot of the page for the visitor
who reached the bottom without converting. Points at the Starter kit page.

## Notes for per-page reuse

Other pages project their own link-set into the same slot (for example Compare and How it works swap
the two secondary links for their own exits) while inheriting the wordmark, the lavender CTA pill, and
the band chrome unchanged. The starter-kit CTA is present on every page's footer per element E3's
"recurs on four of five pages, always pointing at the starter kit."
