# Pin Rationale — showcase-section-02

Schema anchor: graph node; durable half (this file + `content.md` + `meta.yaml`)
under `.context/`, rendered half (the isolation page rendering the shared
component) in the Astro tree, bound by `render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b), not a
fresh fan-out. The whole-page taste decision was made and gated at page altitude;
this pin lifts the "What we do" feature-highlights band into its own reusable
component (`components/sections/starterkit/FeatureHighlights.astro`) with its own
isolation surface so it can be browsed and re-explored independently and restyle
by reference. Baseline = the band exactly as it reads in the approved page.

## Tokens and decisions it embodies

Tan `surface-variant` band; open 3-col grid whitespace-grouped with no card
borders (the variant's "whitespace groups, not boxes" thesis) — `depth`
restrained. `type` considered: eyebrow (`--sek-font-size-xs`) → Bitter section
header (`--sek-font-size-2xl`) → `--sek-font-size-lg` item titles → `md` body,
on the sek ramp via the token idiom. Neutrals-only colour (`restrained`); no
motion; no composed surprise (`delight` restrained). Voice: plain, claim-first.

## Interactivity carried forward

None. Static `repeater` output (icon + text + textarea per row).

## Provenance

- `tokens.json` — warm neutral ramp, radius scale, Bitter/Manrope tokens.
- `voice.yaml` — the "Design / Build / Care" copy voice.
- `rules.json` — the field molecule "whitespace does the grouping" rule.
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the page purpose the section serves.
- `content-hierarchy.md` — block 2's repeater → icon + text + textarea outputs.
- `wireframes/notes.md` — the 3-up card-grid layout this styles.
