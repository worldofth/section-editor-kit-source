# Pin Rationale — showcase-section-06

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). Pricing
is the one section carrying `depth-materiality: considered` — the featured
"Studio" plan lifts by a warm tan fill alone (the review-driven fix that removed
its border and its nested bordered chip, tightening it toward the "whitespace
groups" thesis). Lifted into `components/sections/starterkit/Pricing.astro` with
its own isolation surface.

## Tokens and decisions it embodies

Cream band; three whitespace-separated plan columns, only the featured plan given
a tan fill (`depth` considered = a single elevation cue, by fill not border).
`type` considered: Bitter prices at `--sek-font-size-3xl`. `color` restrained —
the `color` field (per-plan accent) is deliberately held neutral per the
neutrals-only steer. Field outputs render as data: `number` price, `button-group`
period toggle, `switch` as the "Most popular" badge, `checkbox` as the ticked
includes list, `link` as the choose-plan CTA (pill on the featured action only,
one primary per surface). No motion, no delight.

## Interactivity carried forward

The period toggle (`button-group`: Per project / Monthly retainer) — see
`meta.yaml`'s `interactivity-flags`. Rendered statically in the Per project
state; needs a JS toggle to switch the displayed prices at production-port time.
The page is fully legible without it (Per project prices show by default).

## Provenance

- `tokens.json` — warm ramp, radius scale (pill reserved for the primary CTA).
- `voice.yaml` — plan names and CTA copy, verb-led, term-clean.
- `rules.json` — button (pill-on-primary, one primary per surface) + section-card
  (no shadow-heavy elevation, no accent chrome).
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the commercial-offer role in a real theme.
- `content-hierarchy.md` — block 6's number + button-group + switch + checkbox +
  color + link outputs.
- `wireframes/notes.md` — the 3-up plan-column layout.
