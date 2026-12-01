# Pin Rationale — how-it-works-section-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and `meta.yaml`)
lives under `.context/` and whose rendered half (`playground/src/pages/website/sections/mechanism-spine.astro`,
which renders `playground/src/components/sections/MechanismSpine.astro`) lives in the Astro tree, the two
bound by `meta.yaml`'s `render-link`. `meta.yaml` also carries the graph edges in its `child-references`
key (empty here — the spine composes no child pin), plus `page`, `altitude`, `variant-basis`,
`interactivity-flags`, `provenance`, and `budget-profile`.

## Why this one won

This is the S2 signature of the how-it-works page — the "numbered spine" the wireframe session chose
because the layout itself carries the argument. Out of a section-level fan-out of three treatments of the
same branching concept — **A (soft)** lavender ring badges on warm lifted cards, **B (editorial)** big
outline numerals with flat cards, and **C (bold stations)** solid lavender badges on crisp elevated
light cards — the human selected **A** on sight. B was rejected because its oversized numerals detached
from the connecting rail, weakening the "one spine" read; C because its solid lavender badges sat too
heavy and its `surface` cards disappeared against the `surface` field. A won because its warm
`surface-variant` cards honour the brand's "warmth is the material" principle, and its soft
`secondary-container` badges keep the field quiet so the green bookends and the spine — not the markers —
carry the argument.

The spine makes the page's thesis structural: a single green **origin node** ("one decision") branches
down a `brand-anchor` rule into the four mechanism cards, each hung on the rule by a numbered badge, and
the four converge back into a green **terminal node** ("value preserved upward") that bookends the
origin. Two refinements during the session were load-bearing: the value-preserved payoff was folded into
the spine as its terminal node rather than left as a second dark `ProseCardDark` band (which read as a
duplicate of the F2 conversion CTA below it), and the connecting rule was made to **stop at the payoff
node** so the payoff reads as the definitive end of the sequence rather than something with content
missing below it.

The Phase-3 gate confirmed the treatment: the detector floor fired no hard fundamentals violation (its
`nested-cards` warnings are the heuristic over-firing on the approved lifted-card depth, and its
`cream-palette` warning flags the deliberate brand surface); the motion pass measured a clean 6-element
`sekFadeUp` orchestration at 1000ms on ease-out-expo, every rung on the committed ladder, no infinite
animation, `reducedMotionRespected: true`.

## Tokens and decisions it embodies

Colour draws the full on-token family (`color-strategy: maxed`): `primary` green carries the two identity
bookend nodes (the decision and the value — green as identity, not as an ambient accent), `secondary` /
`secondary-container` lavender the mechanism badges, `brand-anchor` the connecting rule, `primary-container`
the terminal payoff card, and warm `surface-variant` the four mechanism cards on the `surface` field.
Green stays reserved for identity and the starter-kit action; the mechanism badges and article links use
lavender so nothing competes with the page's single conversion CTA downstream. Depth is spent to its
budget (`depth-materiality: maxed`): pill badges ring off the rule (`ring-4` on the surface, `shadow-md`)
for a layered z-stack, cards lift on `shadow-md`, all on the 0/2/4/pill radius grid — no radius in the
banned 6–16px band. Motion is a full staggered orchestration (`motion: maxed`): the origin, four
mechanisms, and terminal reveal in sequence on the `--sek-motion-stagger-*` ladder with `ease-out-expo`,
collapsing to 1ms under `prefers-reduced-motion`. Delight is `maxed` — the branch-from-one-node concept,
the green bookends, the layered badges, and the sequential down-spine reveal are the composed moments that
earn the page's noise. Typography is held at `considered`: a clear Bitter display / Manrope body two-tier
(mechanism headings at `xl`, the payoff heading at `2xl`, against `md` body), but the full `xs`–`5xl`
ramp span that would make it `maxed` lives in the page opener, not in this section.

The copy is term-bank clean (`voice.yaml`): the canonical "Inactive Fields" and "lost values" for
schema-evolution safety, no banned vocabulary. The card treatment follows the brand `section-card` rule
(border plus 4px radius grouping; no accent-coloured card chrome), and the motion honours the committed
`250/400/1000/1500ms`, ease-out-family, stagger `25–150ms` ladder.

Deliberate out-of-box departure (`variant-basis: out-of-box`): the spine spends a maxed expressive budget
across four of the five axes where a quieter card grid (its F4 cousin) would not. It stays out-of-box in
the contract's sense — maxed budget with the fundamentals intact — rather than breaking any floor to buy
the effect.

## Interactivity carried forward

None. The entrance reveal is pure CSS (a keyframe animation authored in the component's own scoped
`<style>`, gated to 1ms under `prefers-reduced-motion`) and assumes no JavaScript, so
`interactivity-flags` is empty. One production-port note beyond the flags: the reveal is currently
**load-triggered**; a production build may choose to make it **scroll-triggered** (revealing each numbered
property as it enters the viewport, which would reinforce the "one part at a time" metaphor), and that
would introduce an IntersectionObserver — a JS behaviour to add deliberately at port time, not assumed
here.

## Provenance

The layout descends from the how-it-works `wireframes/notes.md` "numbered stepper" variant-c, which set
the 01–04 spine as the page's signature structural device and flagged the spine as its natural motion
surface. The copy is the settled `pages/how-it-works/content-hierarchy.md` (the intro thesis, the four
mechanism paragraphs with their in-section article links, and the value-preserved payoff). `sitemap.md`
grounds the page's purpose (explain the differentiating mechanism, route to the articles) and its
article-links-not-CTA separation; `section-families.md` designates this the page-owned **S2** signature,
kept separate from the F4 card grid so the layout keeps carrying the "four from one decision" argument.
The marketing `pillar-cluster-architecture-v1` grounds the page's role as the article-marketing landing
whose sections route into deeper articles. Brand `tokens.json`, `voice.yaml`, and `rules.json` (via the
compiled `design-contract.md`) ground the `--sek-*` colour family, the term-bank-clean copy, and the
section-card / motion-ladder rules the budget is spent against.
