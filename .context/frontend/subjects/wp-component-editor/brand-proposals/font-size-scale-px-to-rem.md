# Brand Proposal — font-size-scale-px-to-rem

**Frontend proposes, brand authors.** Writing this file is a frontend-context write on the same
footing as a variant HTML file or a pin. It changes no brand token on its own; it is a proposal for
brand to adjudicate on its own authority. If brand accepts it, brand regenerates `tokens.json` and
`.context/frontend/subjects/wp-component-editor/design-contract.md` then regenerates via
`npm run generate:design-contract` — never by a hand-edit this proposal or the route performs.

## The pressure

The whole type ramp is authored in absolute `px`, so rendered text ignores the reader's browser
font-size preference — a fixed 18px body stays 18px even for a user who has set a larger default for
legibility.

## The contract value it pushes against

`design-contract.md`'s `typography.scale` block — every step is a `px` string
(`xs: 12.5px` … `md: 18px` … `5xl: 54px`), sourced verbatim from `tokens.json`'s
`sek.font.size.*` entries (`"$value": "18px"`, `"$type": "dimension"`). No budget axis is
implicated — this is a unit pressure on the scale itself, not a spend against `typographic-expression`.
A secondary observation for brand to weigh: the ramp has no step at ~`1rem` (16px) — it jumps
`sm: 15px` → `md: 18px`, so a common UI-label size falls between two steps.

## Evidence from the design session

The human's read at the Phase 2 gate of the `site-header` (F0) fan-out. Reviewing variant D's
desktop nav, the user asked for the nav labels at 16px and, seeing the design files, observed the
ramp is expressed in px where rem would be the accessible unit ("16px would be 1rem — can we
translate `--sek-font-size-*` to rem?"). No `design-floor.mjs` or `design-motion.mjs` signal bears
on this — it is a units/accessibility pressure surfaced by eye, not a floor or motion-cap finding.
It reinforces brand's own standing stance in `rules.json` (`_global`): "AA is the floor with zero
exceptions" — rem-based type is the unit that lets a user's own text-size setting hold.

## Proposed direction

Consider expressing the `sek.font.size.*` ramp in **root-relative `rem`** rather than absolute `px`,
so the scale honours the reader's browser text-size preference across every surface that consumes it
(the React editor, PHP admin, docs, and this website). This is a direction, not a drop-in table:
brand owns whether the conversion is a straight `value ÷ 16` (preserving today's default-root
rendering exactly — `18px` → `1.125rem`) or a re-tuned ramp, and owns the separate question of
whether a ~`1rem` UI-label step should join the ramp between `sm` and `md`.

## Provenance

- Target: `website` · Page: `home` · Section: `site-header` (F0), pinned as `home-section-07`
- Rendered evidence: `playground/src/pages/website/sections/site-header.astro` (variant D, folded into the shared `components/sections/SiteHeader.astro`)
- Pin: `.context/frontend/subjects/wp-component-editor/targets/website/sections/site-header/design/home-section-07/`
- Contract pivot: `.context/frontend/subjects/wp-component-editor/design-contract.md` (`typography.scale`)
- Token source: `.context/brand/subjects/wp-component-editor/system/tokens.json` (`sek.font.size.*`)

## Standing authority note

This is a proposal for brand to adjudicate; brand authors, frontend does not. Brand adjudicates on
its own authority, entirely outside the design session that raised it. If brand accepts it, brand
regenerates `tokens.json` and the design-contract regenerates from that regeneration — never from a
hand-edit this proposal or any route performs.
