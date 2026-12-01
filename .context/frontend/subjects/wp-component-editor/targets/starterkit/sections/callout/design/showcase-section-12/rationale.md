# Pin Rationale — showcase-section-12

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). The
reusable callout is the second load-bearing full-bleed **dark bookend band**
(with the showreel, S3) — it closes the page opposite the hero. Lifted into
`components/sections/starterkit/Callout.astro` with its own isolation surface.

## Tokens and decisions it embodies

Warm near-black `on-surface` band with `surface` (cream) text — `color`
restrained (the dark is a neutral bookend, not an accent). `type` considered: a
Bitter closing header at `--sek-font-size-3xl` and a `lg` support line. `depth`
restrained. The one primary action is a cream pill on the dark field (pill
reserved for the primary, one per surface). Field outputs: `global-section` /
`sections` as the reused CTA, `shortcode` as the newsletter form, `link` as the
primary action. No motion, no delight.

## Interactivity carried forward

The newsletter signup (`shortcode` form) — see `meta.yaml`'s
`interactivity-flags`. Rendered as static chrome; needs the project's
shortcode/form handler wired at production-port time. The closing CTA link works
without it.

## Provenance

- `tokens.json` — the warm ramp incl. `on-surface` bookend; pill radius token.
- `voice.yaml` — the closing CTA + newsletter copy, idea-led, no hype.
- `rules.json` — button (pill-on-primary, one primary per surface); quiet field.
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the primary-CTA role (open in the editor / start a project).
- `content-hierarchy.md` — block 12's global-section + sections + shortcode + link.
- `wireframes/notes.md` — the full-bleed dark closing-band bookend.
