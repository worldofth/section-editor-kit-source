# Pin Rationale — showcase-section-01

Schema anchor: the pin is a graph node whose durable half (this file plus
`content.md` and `meta.yaml`) lives under `.context/` and whose rendered half
(the isolation `.astro` page rendering the shared component) lives in the Astro
tree, bound by `meta.yaml`'s `render-link`. `child-references: []` — the hero
composes no separately-pinned element. Held byte-symmetric across the six parity
sources.

## Why this one won

This section pin is an **extraction from the settled page design** `showcase-page-01`
(variant-b "editorial"), not a fresh section fan-out. The whole-page taste
decision was already made and gated at page altitude: the human selected
variant-b for its airy, space-per-section reading, and the Phase 3 gate closed
the AA-contrast floor violation, the silent Bitter-font bug, and the
review-driven nested-box/type-ramp cleanups. Extraction lifts the hero band out
of that approved page into its own reusable component
(`components/sections/starterkit/Hero.astro`) with its own isolation render
surface, so it can be screenshotted, floor-checked, browsed in the library, and
re-explored independently — and so a restyle propagates back to the page by
reference. The baseline pinned here is the hero exactly as it reads in the
approved page.

## Tokens and decisions it embodies

- **Colour — `restrained`.** Warm cream `surface` field with `on-surface-variant`
  muted text and the one dark `on-surface` pill CTA. No accent family in a
  compositional role — the neutrals-only session steer and brand's
  warmth-is-the-material principle.
- **Type — `considered`.** A clear multi-tier split on the sek ramp:
  `--sek-font-size-xs` uppercase eyebrow → Bitter display headline at
  `--sek-font-size-4xl` → Manrope intro at `--sek-font-size-lg`. Authored with
  the token font-size idiom (`text-[length:var(--sek-font-size-*)]`) so it tracks
  the ramp rather than hardcoding px. This is the hero's primary expressive move.
- **Depth — `restrained`.** Flat cream band, one 4px-radius image placeholder,
  no elevation cues; radius stays on the sek `0 / 2px / 4px / pill` scale, pill
  reserved for the single primary action (brand `button` rule).
- **Motion — `restrained`.** No animation or transition authored.
- **Delight — `restrained`.** Strictly the opener statement; no composed
  surprise.
- **Voice.** Idea-led, claim-first, no em dashes, no banned terms; the CTA is
  verb-led ("See our work").

## Interactivity carried forward

None. The hero is static; its `link` (CTA) and `hidden` (anchor id `hero`) field
outputs are plain markup with no JS behaviour.

## Provenance

- `.context/brand/subjects/wp-component-editor/system/tokens.json` — the warm
  neutral ramp, the radius scale, and the Bitter/Manrope font tokens the band
  draws on.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the eyebrow,
  headline, and CTA copy voice.
- `.context/brand/subjects/wp-component-editor/system/rules.json` — the
  pill-on-primary / one-primary-per-surface button rule and the AA floor.
- `.context/frontend/subjects/wp-component-editor/design-contract.md` — the
  expressive-budget axes this section's profile is keyed to.
- `.context/frontend/subjects/wp-component-editor/targets/starterkit/sitemap.md`
  — the page purpose and intent the hero opens on.
- `.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md`
  — block 1's field outputs (text / wysiwyg / image / link / icon / block-padding
  / hidden-anchor) and the grounded Fieldwork hero copy.
- `.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/wireframes/notes.md`
  — the split text-left / image-right hero layout this design styles.
