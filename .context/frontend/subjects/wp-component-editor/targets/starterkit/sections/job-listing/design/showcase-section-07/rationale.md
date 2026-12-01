# Pin Rationale — showcase-section-07

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). Job
listing is one half of the **job+event paired rhythm row** — the wireframe's
sharpest density move (two structurally-different block types sharing one band).
Per the human's "keep them separate, no merges" call, it is its own section pin,
authored as an **inner-content component** (no band): the composing page and the
isolation page own the tan band + placement, following the website "component =
inner content, page = placement" precedent. Lifted into
`components/sections/starterkit/JobListing.astro`.

## Tokens and decisions it embodies

`color` restrained (warm neutrals on the shared tan band). `type` considered:
Bitter role header at `--sek-font-size-xl` over `sm` detail. `depth` restrained
(no card border — the band groups the pair). The field outputs render as stored
data, per the wireframe's guiding lens: `range`(dual) as a salary band with a
filled track, `radio` as a selected dot (Full-time), `select`(multiple) as warm
skill chips. No motion, no delight.

## Interactivity carried forward

None. The salary band, contract radio, and skill chips are all static field
output, not live controls.

## Provenance

- `tokens.json` — warm ramp, radius scale, fonts.
- `voice.yaml` — role/skills copy.
- `rules.json` — button (pill primary "Apply for this role") + quiet-field.
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the real-theme intent.
- `content-hierarchy.md` — block 7's range(dual) + radio + select(multiple) outputs.
- `wireframes/notes.md` — the job+event paired-row layout.
