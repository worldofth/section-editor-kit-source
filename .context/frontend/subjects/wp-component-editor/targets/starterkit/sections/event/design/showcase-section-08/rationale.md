# Pin Rationale — showcase-section-08

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). Event is
the other half of the **job+event paired rhythm row**. Per the human's "keep them
separate" call it is its own section pin, authored as an **inner-content
component** (no band); the composing page and isolation page own the tan band +
placement. Lifted into `components/sections/starterkit/Event.astro`.

## Tokens and decisions it embodies

`color` restrained (warm neutrals on the shared tan band). `type` considered: a
Bitter event title at `--sek-font-size-xl` and a Bitter date numeral in the
calendar tile. `depth` restrained (a cream date tile lifts off the tan band by
fill). The field outputs render as stored data: `calendar` as the date tile,
`time`/`datetime` as the doors/start line, `date-range` as the multi-day run. No
motion, no delight.

## Interactivity carried forward

None. The date tile and schedule lines are static field output.

## Provenance

- `tokens.json` — warm ramp, radius scale, fonts.
- `voice.yaml` — the event copy.
- `rules.json` — quiet-field discipline; outline "Add to calendar" is secondary
  (not pill).
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the real-theme intent.
- `content-hierarchy.md` — block 8's calendar + time + datetime + date-range.
- `wireframes/notes.md` — the job+event paired-row layout.
