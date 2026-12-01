# Pin Rationale — showcase-section-10

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). The
related-articles band is an open, whitespace-grouped 3-up of teaser cards on a
tan band, with tags + author + a more-reading menu. Lifted into
`components/sections/starterkit/RelatedArticles.astro` with its own isolation
surface.

## Tokens and decisions it embodies

Tan band; `color` restrained. `type` considered: eyebrow → Bitter header →
`--sek-font-size-lg` teaser titles. `depth` restrained (image placeholders lift
by cream fill, no card borders — whitespace groups). Field outputs render as
data: `post-object` as the teasers, `taxonomy` as warm tag chips, `user` as the
byline, `menu` as the "More reading" link. No motion, no delight.

## Interactivity carried forward

None. Static teaser/tag/author/menu output.

## Provenance

- `tokens.json` — warm ramp, radius scale, fonts.
- `voice.yaml` — the article titles, term-clean ("split concerns by section").
- `rules.json` — whitespace-grouping over boxes.
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the real-theme intent.
- `content-hierarchy.md` — block 10's post-object + taxonomy + user + menu outputs.
- `wireframes/notes.md` — the 3-up teaser layout.
