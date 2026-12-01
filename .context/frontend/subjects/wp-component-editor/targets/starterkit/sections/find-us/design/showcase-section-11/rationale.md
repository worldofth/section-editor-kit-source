# Pin Rationale — showcase-section-11

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). Find-us
is a two-column address / map band on cream. Lifted into
`components/sections/starterkit/FindUs.astro` with its own isolation surface.

## Tokens and decisions it embodies

Cream band; `color` restrained. `type` considered: eyebrow → Bitter "Fieldwork"
header → `md` address/contact. `depth` restrained (a tan-filled map placeholder,
no borders). Field outputs render as data: `location`/`address` as the rendered
address, `map` as the pin placeholder, `email` and `text`(phone) as their stored
values. No motion, no delight.

## Interactivity carried forward

None. Static address / map / email / phone output.

## Provenance

- `tokens.json` — warm ramp, radius scale, fonts.
- `voice.yaml` — the contact copy.
- `rules.json` — quiet-field discipline.
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the real-theme intent.
- `content-hierarchy.md` — block 11's location/address + map + email + text outputs.
- `wireframes/notes.md` — the two-column address/map layout.
