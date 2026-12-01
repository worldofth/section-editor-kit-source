# Pin Rationale — showcase-page-01

Schema anchor: the pin is a graph node whose durable half (this file plus
`content.md` and `meta.yaml`) lives under `.context/` and whose rendered half
(the `.astro` artefact) lives in the Astro tree, the two bound by `meta.yaml`'s
`render-link` key. `meta.yaml` also carries the graph edges in its
`child-references` key (empty here — this page pin was authored self-contained,
not composed from separately-pinned section variants), plus `page`, `altitude`,
`variant-basis`, `interactivity-flags`, `provenance`, and `budget-profile` —
eight keys in all.

This pin schema stays byte-symmetric across six parity sources — both governing
specs' Data Models, both pin templates, and the `design` and `library` SKILLs.

## Why this one won

The fan-out ran three neutral, deliberately basic page-altitude variants over
the wireframe's chosen "magazine, varied widths" layout, under the human's
explicit steer to keep this **neutral-only and basic — a page that showcases
SEK's field vocabulary, not one that sells the brand**: `variant-a` (warm
document, all-restrained), `variant-b` (editorial, type + depth considered),
and `variant-c` (field-forward, mono data labels). The machine-written
recommendation pointed at `variant-a` as the safest "reads like a real theme"
middle. The human's eye landed on `variant-b` instead, for one reason stated
plainly: it is **airy and gives each of the twelve heavy sections room to
breathe** — whitespace and a stronger Bitter type hierarchy carry the density
that the wireframe flagged as the page's governing tension, so the page reads as
a quiet magazine rather than twelve stacked bands. That "space per section" is
what tipped it over `variant-a`'s tighter carded reading and `variant-c`'s
denser, more documentation-flavoured mono treatment.

It was then hardened through the Phase 3 gate against the human-selected
reference (itself). Three fixes were made and re-verified against the detector
floor: a real **AA-contrast floor violation** was closed (muted text moved off
the `outline` border-tone, which hit 3.5–4.0:1 on the cream/tan bands, onto
`on-surface-variant` at ~7:1 — brand's AA-zero-exceptions rule, tones move); a
**silent font bug** was caught (the Bitter display font had been compiling to
`font-weight` via the ambiguous `font-[var(...)]` form and never applying — the
`font-[family-name:var(...)]` idiom fixes it so the brand's Bitter/Manrope
pairing is actually present); and, on the fresh-context adversarial reviewer's
read, the variant was tightened toward its own "whitespace groups, not
boxes-within-boxes" thesis (chip/badge and featured-card borders dropped in
favour of warm fills) and its type snapped onto the sek ramp with body leading
restored. The reviewer's own conclusion: the declared budget-profile is
"substantially corroborated by the evidence, with no fundamentals violation."

## Tokens and decisions it embodies

- **Colour — `color-strategy: restrained`.** Warm `--sek` neutral ramp only:
  `surface` (`#F4F0E9`) as the field, `surface-variant` (`#EBE1D2`) as the tan
  rhythm-band tint, `on-surface` (`#1C1C18`) as the warm near-black bookend
  bands (showreel + callout) and as the single dark pill CTA per surface,
  `on-surface-variant` (`#4C463B`) as muted text, `outline`/`outline-variant`
  as borders. No primary/secondary/tertiary/brand-anchor family plays any
  compositional role — the deliberate honouring of the human's neutral-only
  steer and of the brand's "warmth is the material, never the coating"
  principle (the cream field *is* the warmth, not an accent laid on top).
- **Type — `typographic-expression: considered`.** A clear multi-tier split on
  the sek ramp: xs (12.5px) uppercase eyebrow → large Bitter display header
  (up to 45px) → Manrope body (18px). Bitter for headings, Manrope for body,
  per the brand pairing. The stronger type hierarchy is the variant's primary
  expressive move and what buys the "editorial" reading.
- **Depth — `depth-materiality: considered`.** sm (4px) / xs (2px) radius with
  single elevation cues — warm fills lift cards off their bands, hairline
  `outline` borders on buttons and tiles — never shadow-heavy elevation and
  never accent-coloured chrome (brand `section-card` rule). Radius stays strictly
  on the sek `0 / 2px / 4px / pill` scale; the banned 6–16px middle band is
  never touched. Pill radius is reserved for the one primary action per surface
  (brand `button` rule).
- **Motion — `restrained`.** No animations or transitions authored; the motion
  manifest is empty and, uniquely, corroborated by the static markup itself
  (zero animation/transition utilities, no client JS). Consistent with a basic
  showcase page.
- **Delight — `restrained`.** Strictly utilitarian; the field-output forms
  (salary band, ticked lists, chips, star rating, date tile) are rendered
  plainly. No composed surprise moments.
- **Voice / component rules.** Copy follows `voice.yaml` — idea-led, claim-first,
  no em dashes, no banned terms; CTAs are verb-led ("See our work", "Apply for
  this role", "Start a project"). No horizontal section-divider rules — rhythm
  is carried by warm background shifts (cream ↔ tan ↔ dark) and whitespace, per
  the brand's no-section-rules guidance.

**Accepted, documented floor deviations** (detector findings deliberately not
"fixed", because each is a detector-vs-brand-philosophy false positive or a UA
default rather than a defect): `nested-cards` ×63 — the detector reads the
cream/tan/dark band-rhythm (background sections carrying content) as
background-inside-background nesting; this banded layout is exactly the airy
structure the human selected, and removing the chip/card borders did not move
the count, confirming the bands are the source. `cream-palette` ×1 — the flagged
`rgb(244,240,233)` is the brand's own mandated `surface` token and the literal
Pass example in the design-contract's "warmth is the material" principle, not
reflexive AI beige. `design-system-font-size: 16px` ×1 — the `<html>` document
root's browser-default size, not an authored value; every authored text size is
on the sek ramp, and changing the root would rescale the rem base all spacing
keys off.

## Interactivity carried forward

See `meta.yaml`'s `interactivity-flags`. Three behaviours are rendered as static
chrome in a single state and must be re-authored in the project's chosen JS
layer at production-port time, never assumed to port automatically: the pricing
**period toggle** (button-group, block 6), the **FAQ tab rail** (tabs, block 9),
and the **newsletter signup** (shortcode form, block 12). The static subset
ships zero client JS by design, so each is expressed here only as a flag. Note
for a future port: all three are progressive-enhancement-friendly — the page is
fully legible and every field's output is visible without any of them running.

## Provenance

- `.context/brand/subjects/wp-component-editor/system/tokens.json` — the `--sek`
  design-token vocabulary the variant draws on through the playground's
  brand-mapped utilities: the warm neutral colour ramp, the `0 / 2px / 4px /
  pill` radius scale, and the Bitter (display) / Manrope (body) font tokens.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — how the copy
  sounds: idea-led, claim-first, no em dashes, the terminology bank's banned
  words (`powerful`, `easy`, `simple`, `custom`, `component`, `block`,
  `solution`) kept out of the framing copy and CTAs.
- `.context/brand/subjects/wp-component-editor/system/rules.json` — the component
  patterns the variant honours: AA-zero-exceptions contrast, pill-on-primary /
  one-primary-per-surface buttons, border-plus-4px section-cards without
  shadow-heavy or accent chrome, the radius middle-band ban.
- `.context/frontend/subjects/wp-component-editor/design-contract.md` — the
  compiled expressive-budget axes and their leveled vocabulary, and the craft
  floor the Phase 3 detector gate enforced.
- `.context/discovery/subjects/wp-component-editor/foundation.md` — the page's
  intent: the dev-as-evaluator who must predict the full extent and learning
  cost of SEK's field vocabulary, and the `all-options-on-display` value that
  makes a whole-palette showcase the right shape for this page.
- `.context/frontend/subjects/wp-component-editor/targets/starterkit/sitemap.md`
  — the page's purpose, intent ("trust this is a real theme to build on, not a
  toy"), and primary-CTA (open this page in the editor to see how it's composed).
- `.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md`
  — the twelve settled content blocks, the field-output framing (render the
  stored value, not the editor control), the 36-field-type coverage map, and the
  grounded Fieldwork studio demo content.
- `.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/wireframes/notes.md`
  — the chosen "magazine, varied widths" layout (variant-b) this design applies
  visual style to, including the dark-band bookends and the job+event paired
  rhythm row.

Marketing's `2026-h2` conversion-hub session was consulted but did not
materially shape this pin: it names the starter kit as the subject's primary
conversion door but is website-scoped and enumerates no theme pages, so the page
is grounded in discovery and the sitemap rather than a marketing inventory.
