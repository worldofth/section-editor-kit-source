# Pin Rationale — showcase-section-03

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). This is
one of the two load-bearing full-bleed **dark bookend bands** (with the callout,
S12) the wireframe flagged as rhythm anchors — kept as-is from the approved page.
Lifted into `components/sections/starterkit/Showreel.astro` with its own
isolation surface.

## Tokens and decisions it embodies

Warm near-black `on-surface` band with `surface` (cream) text and
`on-surface-variant` media tiles — `color` restrained (the dark is a neutral,
not an accent). `type` restrained: only an eyebrow label over media, no display
moment. `depth` restrained (flat tiles, 4px radius). No motion, no delight. The
band's darkness is the rhythm device, not decoration.

## Interactivity carried forward

None. Static `gallery` + `oembed` (video placeholder) + `file` (deck link) +
`image` output.

## Provenance

- `tokens.json` — the warm neutral ramp incl. `on-surface` / `on-surface-variant`.
- `voice.yaml` — the "Selected work" / deck-download copy voice.
- `rules.json` — no shadow-heavy elevation on the media tiles.
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the "real theme" intent the showreel supports.
- `content-hierarchy.md` — block 3's gallery + oembed + file + image outputs.
- `wireframes/notes.md` — the full-bleed dark bookend + gallery strip layout.
