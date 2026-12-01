# Pin Rationale — showcase-section-09

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). The FAQ /
tabbed-details band is a left tab-rail / right panel on a cream band. Lifted into
`components/sections/starterkit/Faq.astro` with its own isolation surface.

## Tokens and decisions it embodies

Cream band; `color` restrained. `type` considered: a Bitter panel header over
`md` body; the active tab is marked with an `on-surface` left border and weight,
not colour. `depth` restrained (no card border; whitespace + the rail group).
The `tabs` field renders its stored output — the Process tab active with its
`text` + `wysiwyg` body shown. No motion, no delight.

## Interactivity carried forward

The tab rail (`tabs`: Process / Tech / Handover) — see `meta.yaml`'s
`interactivity-flags`. Rendered statically with Process active; needs JS to
switch tab + panel at production-port time. The page is legible without it (the
Process panel shows by default).

## Provenance

- `tokens.json` — warm ramp, radius scale, fonts.
- `voice.yaml` — the "how an engagement runs" copy, plain and specific.
- `rules.json` — tabs-toggles state changes at return-tier speed (flagged for JS).
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the real-theme intent.
- `content-hierarchy.md` — block 9's tabs → text + wysiwyg outputs.
- `wireframes/notes.md` — the left tab-rail layout.
