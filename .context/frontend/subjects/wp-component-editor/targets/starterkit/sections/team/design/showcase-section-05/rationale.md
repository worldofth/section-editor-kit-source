# Pin Rationale — showcase-section-05

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). The team
band is an open, whitespace-grouped 3-up on a tan band — no card borders, the
gaps group. Lifted into `components/sections/starterkit/Team.astro` with its own
isolation surface.

## Tokens and decisions it embodies

Tan `surface-variant` band; open 3-col grid, `depth` restrained (headshot
placeholders lift off the band by cream fill, no borders). `type` considered:
eyebrow → Bitter header → `--sek-font-size-lg` names → `md`/`sm` meta. `color`
restrained. The `select`(single) department renders as its stored output — a
small warm-filled tag (Design / Engineering / Care) — not a dropdown control.
`email` and `url` render as their stored link text. No motion, no delight.

## Interactivity carried forward

None. Static `children` cards → image + text + email + url + select output.

## Provenance

- `tokens.json` — warm ramp, radius scale, fonts.
- `voice.yaml` — role/name copy, terminology-clean.
- `rules.json` — whitespace-grouping over boxes-within-boxes.
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the "real theme" intent.
- `content-hierarchy.md` — block 5's children → image + text + email + url + select.
- `wireframes/notes.md` — the 3-up card-grid team layout.
