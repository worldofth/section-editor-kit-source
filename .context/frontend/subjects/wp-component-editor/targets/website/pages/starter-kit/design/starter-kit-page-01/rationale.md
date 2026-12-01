# Pin Rationale — starter-kit-page-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. `meta.yaml` also carries the graph
edges in its `child-references` key (a page pin references its section pins, a section pin its
element pins), plus `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, and
`budget-profile` — eight keys in all.
This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5).
Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding.

This file is durable in a way the rest of the pin isn't: it travels with the component into the
production theme even after the rendered `.astro` is translated to the project's production templating language,
because the reasoning captured here
— why this variant won, and which decisions it embodies — stays true regardless of templating
language. Write it for a reader encountering this pin months later with no memory of the session that
produced it.

## Why this one won

This was variant C of a three-variant page-altitude fan-out over the `starter-kit` conversion door, all
three styling the chosen wireframe layout (`variant-b`, "split hero + grids"). The three explored a
deliberate in-box→out-of-box spread: **A** stayed system-tight (every axis `considered`, the calm
canonical composition); **B** loaded the whole noise budget into a filled conversion hero panel
(`typographic-expression` maxed, the rest considered); **C** pushed to the expressive ceiling on all five
axes. The machine-written recommendation pointed at B, on the argument that this page's trust-led register
wants its noise concentrated at the one convert moment rather than spread across the page.

The human overrode that recommendation and selected **C**, on the strength of its single strongest idea:
the framed **terminal-visual hero panel** that renders "the download is the install" as a concrete
three-step mechanic instead of a bare download link — so the visitor understands *what the download does*
before they click — and the way that mechanic is then re-emphasised downstream by the numbered
`how it works` grid ("one download, three moves"). For a conversion door whose whole brief is "concrete
mechanics and trust, not hype," showing the mechanic beat naming it.

Two see-react-refine cycles followed against the human's eye. First: the three-across proof grids were
made equal-height, and the cards sitting on the warm tinted (`surface-variant`) sections were flipped to a
light `surface` fill so they read as raised tiles instead of blending into their band (the shared
`PointCard`'s fixed warm fill can't be lightened without restyling home, so those two grids carry an inline
light-fill card of identical chrome — see below). Second: a CSS **subgrid** was added to those inline grids
so each card spans shared title/body row tracks — fixing a real alignment defect where a single-line-title
card ("Nothing locked") started its body higher than its two-line-title neighbours. After the second cycle,
every title band and body band lines up across each row.

The Phase-3 read-sharpeners backed the commit: the detector floor found **no** fundamentals violation
(no low-contrast, gradient-text, off-token-hue, banned-radius, or off-ladder finding) against the boldest
color+depth surface in the set — the dark brand-anchor terminal card with light-on-dark text; the motion
manifest measured 15 animated elements fully on the committed ladder (400/1000ms, ease-out-expo, zero
infinite, `reducedMotionRespected: true`); and the fresh-context adversarial pre-read judged the all-axes
`maxed` claim genuinely earned and clean, with its one live tension — the volume of the `nested-cards`
warning — resolved as detector looseness on a legitimately card-dense page (the count did not move when the
wrapper divs were removed, confirming it counts text elements inside cards, not real nesting).

## Tokens and decisions it embodies

**Colour (`color-strategy: maxed`).** Full family use, concentrated on the surfaces that earn it: green
`primary` reserved throughout for the Download action (the identity colour as action, never a state
colour, per the brand `button` rule); the dark `brand-anchor` field for the terminal-visual hero panel and
the final convert band; and lavender `secondary-container` for the numbered mechanism markers — the cool
corrective used decoratively, not as an action or a state. Warm neutrals (`surface`, `surface-variant`)
carry the field per principle 3, "warmth is the material." Amber is absent (I6). No off-token hue was
introduced to buy expressive punch — the maxed budget is spent entirely inside the token families.

**Type (`typographic-expression: maxed`).** Bitter display against Manrope body throughout (the deliberate
title/body pairing), with strong role contrast: a 5xl display H1, 3xl section H2s, `lg` card titles, `md`
body, `sm` supporting text and eyebrows. Honest note for a future reader: the ramp reaches 5xl→sm with full
role contrast but does not author the smallest `xs` (12.5px) step, so it is "maxed" in role-contrast and
display reach rather than in literal full-ramp span (5xl→xs); the human accepted this at the gate. A stray
off-ramp 16px the floor flagged as advisory is a browser-default leak, not an authored step.

**Depth (`depth-materiality: maxed`).** Layered materiality concentrated on the hero: the framed terminal
card with window chrome and a stacked shadow, the filled convert band, and raised light card tiles — all on
the 0/2px/4px/pill radius grid (the banned 6–16px middle band is never touched). The floor's high
`nested-cards` count is this maxed-depth budget being spent on a card-dense page, judged noise-free at the
gate.

**Motion (`motion: maxed`).** Full staggered orchestration — a hero entrance and staggered three-up grid
reveals via the `sek-in`/`sek-in-slow` classes on the committed ladder (durations 400/1000ms under the
1500ms ceiling, `--sek-ease-out-expo` easing, `sek-d1/d2/d3` staggers), 15 animated elements, zero infinite
loops, and `prefers-reduced-motion` collapse honoured. Measured clean against the ladder with no off-ladder
duration, easing, or stagger.

**Delight (`delight: maxed`).** The terminal-visual "download is the install" moment and the lavender
numbered mechanism markers — countable composed moments, bounded by the craft floor (no fundamentals
violation introduced to buy surprise).

**Out-of-box basis and reuse.** `variant-basis: out-of-box` because the variant maxes every axis while
keeping the fundamentals intact — the canonical out-of-box definition.

**Post-pin extraction + abstraction (section/element decomposition).** After this page pin was written,
the page was decomposed into referenceable section and element pins, and `variant-c.astro` was re-pointed
to compose them by reference (a behaviour-preserving change — the rendered output is byte-identical). Then,
at the human's direction, the decomposition was **abstracted** to match the production reality (one section
and one card filled with data, not a family of near-duplicates):

- The three grid sections ("what you get", the numbered "download is the install", "why start here") were
  recognised as **one section with different content and a card variant**, and collapsed into a single
  reusable **`CardGrid`** base (`starter-kit-section-02`), which the page composes three times.
- The light card and the numbered warm card were collapsed into a single unified **`Card`** element
  (`starter-kit-element-01`), whose variants are **data**: the fill is a cascading `--sek-card-surface`
  custom property the composing band sets (light `surface` on the tinted bands, `surface-variant` on the
  light band), and the numbered marker is an optional `badge` slot. This keeps the whole thing inside the
  static subset (no props/`{expr}`) while modelling "one component filled with data". It supersedes the
  interim `PointCardLight`; the "install steps" grid no longer references the shared `PointCard`
  (`home-element-02`) — all three grids use this one `Card`.

The page's `child-references` now name four section pins — `starter-kit-section-01` (F5 split hero),
`-04` (the live-preview product-proof section), `-02` (the F4 `CardGrid` base, reused for all three grids),
`-03` (F2 convert band) — plus the shared F1 `Footer` base (`home-section-01`) and the unified `Card`
element (`starter-kit-element-01`, projected into the grids). Only the header nav and the after-install /
plugin-only 2-col row remain inline. A restyle of `CardGrid` or `Card` now propagates to all three grids at
once.

**Post-pin addition — the live-preview section (`starter-kit-section-04`).** Added after this page pin was
settled, in a later session, to close a gap the original design could not: when the page was first designed
there was no starter kit or example content to show, so "example sections you can read, edit, and build on"
was told in words and never demonstrated. The new section (content-hierarchy §2, "See it in the editor")
carries a bespoke mid-edit capture of the editor's live-preview split-pane — the Hero headline caught
half-typed on the left, the same words rendering live on the right — and sits **directly under the hero**
as the landing product-proof (show, then tell), on the plain surface band so it flows out of the hero while
the tinted "What you get" below stays the clean background-shift break. It is an in-box, all-`considered`
section by design: it stays quiet so the page's existing noise moments (the split hero, the convert band)
keep their weight. `variant-c.astro` composes it by reference as `LivePreview` between the hero and "What
you get"; see its own pin (`starter-kit-section-04`) for the full rationale.

## Interactivity carried forward

None. `meta.yaml`'s `interactivity-flags` is empty — the rendered `.astro` ships zero client JS (no
`client:*` islands). All motion is declarative CSS animation with a `prefers-reduced-motion` collapse; the
CTAs are plain accessible `<a>` anchors whose real destinations are wired per-instance at production-port
time. There is no tab/carousel/accordion behaviour to re-author downstream.

## Provenance

- **`.context/brand/subjects/wp-component-editor/system/tokens.json`** — the `--sek-*` token vocabulary
  (the warm-neutral surfaces, the green/lavender/brand-anchor families, the type ramp, the 0/2/4/pill radius
  grid) the variant draws on through the playground's brand-mapped utility layer.
- **`.context/brand/subjects/wp-component-editor/system/voice.yaml`** — voice signature and the terminology
  bank; grounded the term-bank-clean copy (claim-first, no hype, no banned vocabulary) and the composite-CTA
  framing.
- **`.context/brand/subjects/wp-component-editor/system/rules.json`** — the component do/don't rules:
  pill-radius one-primary-per-surface buttons, the motion ladder, the card-chrome discipline, and the
  identity-colour-is-not-a-state-colour rule that keeps green for the action only.
- **`.context/frontend/subjects/wp-component-editor/design-contract.md`** — the compiled brand projection
  read live for the five expressive-budget axes and their leveled vocabulary, plus the craft-floor rules and
  banned-vocabulary the copy was checked against.
- **`.context/discovery/subjects/wp-component-editor/foundation.md`** — the page's underlying intent (the
  dev seeing the kit as the fastest credible way to run SEK in a real theme), carried into this design via
  the content hierarchy and sitemap.
- **`.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md`** — the
  page's conversion role as the site's primary conversion door, the first-party instrumented download, and
  the plugin-only path kept as a quiet secondary off-ramp.
- **`.context/frontend/subjects/wp-component-editor/targets/website/sitemap.md`** — the page's `purpose`,
  `intent`, and `primary-cta` ("Download the starter kit"), and its co-equal-entry-point standing.
- **`.context/frontend/subjects/wp-component-editor/targets/website/section-families.md`** — the reuse map
  and system-first build order that decided the approach: reuse the F1 footer and E1 point-card bases, design
  the page's one signature (the split hero), and compose the rest.
- **`.context/frontend/subjects/wp-component-editor/targets/website/pages/starter-kit/content-hierarchy.md`**
  — the settled, priority-ordered copy the design carries (see `content.md`).
- **`.context/frontend/subjects/wp-component-editor/targets/website/pages/starter-kit/wireframes/notes.md`**
  — the chosen `variant-b` layout, the flagged motion opportunities (staggered grid reveals, the hero as the
  single expressive primary), and the guidance to keep the plugin-only off-ramp visually secondary.
