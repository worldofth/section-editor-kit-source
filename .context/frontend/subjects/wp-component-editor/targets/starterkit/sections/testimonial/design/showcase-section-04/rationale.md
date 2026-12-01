# Pin Rationale — showcase-section-04

Schema anchor: graph node; durable half under `.context/`, rendered half (the
isolation page rendering the shared component) in the Astro tree, bound by
`render-link`. `child-references: []`.

## Why this one won

Extraction from the settled page design `showcase-page-01` (variant-b). The
testimonial is the airiest moment in the page — a large centred pull-quote framed
by whitespace on a cream band — one of the reasons the human chose variant-b for
its space-per-section reading. Lifted into
`components/sections/starterkit/Testimonial.astro` with its own isolation surface.

## Tokens and decisions it embodies

Cream `surface` band, generous `py-28`. `type` considered: a Bitter pull-quote at
`--sek-font-size-2xl` is the section's single expressive move, over `md`
attribution and `sm` rating. `color` restrained; `depth` restrained (a flat
round portrait placeholder, no elevation). The `range`(single) rating renders as
its stored output — five filled squares + "5 / 5" — not a slider control. No
motion, no delight.

## Interactivity carried forward

None. Static `wysiwyg` quote + `text` attribution + `image` portrait +
`range`(single) rating output.

## Provenance

- `tokens.json` — the warm ramp + Bitter/Manrope tokens.
- `voice.yaml` — the quote is real, specific praise ("nothing got lost"), no hype.
- `rules.json` — quiet-field discipline; the quote earns the one noisy moment.
- `design-contract.md` — the expressive-budget axes.
- `sitemap.md` — the trust/"real theme" intent social proof supports.
- `content-hierarchy.md` — block 4's wysiwyg + text + image + range outputs.
- `wireframes/notes.md` — the centred pull-quote treatment.
