# Pin Rationale — home-section-06

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the Astro
tree, the two bound by `meta.yaml`'s `render-link` key; `meta.yaml`'s `child-references` carries the
graph edge to the E2 content-card element. This is the F4-variant articles teaser — home's 1-up content
card family instance, the sixth section promoted out of the settled home design.

## Why this one won

An extraction, not a fan-out selection. Home's writing teaser was settled in `design-c`: a left-set
heading (eyebrow + h2) above a single image-led content card teasing the reasoning behind SEK. It was
extracted as the home instance of the F4 card family's image-led variant, composing the shared E2
content-card once — the 1-up form that grows into a row as more articles ship (the article page's
keep-reading row is the multi-card sibling).

The extraction was a **pure visual no-op**: re-composing the section to compose the shared
`ContentCard` left the full home render byte-identical (0 differing pixels, ImageMagick AE). Home's
content and placement are baked here; consistency travels through the referenced content-card.

## Tokens and decisions it embodies

The heading eyebrow is neutral `on-surface-variant` (unlike the mechanism grid's green accent), keeping
this low-priority section quiet — it warms the reader, it does not convert, so it earns no accent. The
teaser card is the neutral E2 content-card. Type is a clear hierarchy (2xl h2, xl card title, sm body).
The lead image sits in the material-warmth register per the `field` imagery rule. 4px radius throughout;
amber absent per invariant I6.

Budget allocation, per axis:

- **color-strategy: restrained** — neutral heading and card; no accent, matching the section's low
  hierarchy.
- **typographic-expression: considered** — a clear multi-tier hierarchy (2xl heading, xl card title, sm
  body).
- **depth-materiality: considered** — the content card's 4px radius plus a single shadow/hover-lift cue.
- **motion: considered** — the card's hover-shadow and group-hover read-more transition on the token
  ladder.
- **delight: considered** — the editorial image-led card, a composed moment.

In-box — home's instance of the shared content-card family.

## Interactivity carried forward

None in the JS sense. The section's only motion is the content-card's CSS hover/transition; no
JavaScript is assumed, so `meta.yaml`'s `interactivity-flags` is empty. The card's real article `href`
and its lead `<img>` are wired at production-port time (see the referenced element pin,
`home-element-03`).

## Provenance

Grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the neutral colours, the radius,
and the motion tokens; brand `voice.yaml` for the give-away framing register; brand `rules.json` for the
`section-card` grouping and `field` imagery rules; discovery `foundation.md` for the brand's Caregiver
give-away content strategy this teaser embodies; `section-families.md` for the F4 family definition and
home's 1-up-that-grows variant role; the home `content-hierarchy.md` (block 6, articles / writing teaser)
for the heading and card copy; and the generated `design-contract.md` for the budget-axis vocabulary.
The settled treatment descends from the `design-c` home render.
