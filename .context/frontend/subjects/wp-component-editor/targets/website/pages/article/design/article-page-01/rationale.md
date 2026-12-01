# Pin Rationale — article-page-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and `meta.yaml`)
lives under `.context/` and whose rendered half (`playground/src/pages/website/pages/article/designs/variant-c.astro`)
lives in the Astro tree, the two bound by `meta.yaml`'s `render-link` key. `meta.yaml` also carries the
graph edges in its `child-references` key (this page references its two article signatures plus the three
shared bases it composes), plus `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`,
and `budget-profile`.
This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5).
Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding.

## Why this one won

This is the design of the `article` page — the brand's Caregiver give-away content and the individual-article
template the site ships one instance of at launch (the keystone pillar essay, "Split by section, not by
technology"). Out of a three-variant fan-out — **A** editorial-centred (in-box, considered across every axis),
**B** left-editorial / byline-forward with a softened inline invitation (in-box), and **C** out-of-box editorial
max — the human selected **C** on sight, agreeing with the machine-written recommendation.

C won because the article's whole job is to signal clear thinking and craft ("the reader leaves with a sharper
mental model and a sense that SEK's makers think clearly"), and C spends its expressive budget precisely on the
reading experience where that signal lives: a 5xl Bitter display title entering on a staggered fade-up, a green
drop-cap opening the essay, and a single full-measure pull-quote set off mid-read — while the body copy stays as
quiet and legible as the wireframe's pruned variant-a. A was the strong in-box fallback but read a touch plain for
the brand's flagship essay; B's left-set rhythm and softened invitation were the best *ideas* in the fan-out, but
its execution left a large empty right gutter running the length of the essay (the same "rail sat mostly empty"
weakness that pruned the wireframe's own variant-b) — its softened-invitation idea remains a graft candidate.

The Phase-3 gate confirmed the treatment held its fundamentals. The detector floor fired **zero** hard
fundamentals violations: its `nested-cards` warnings (29) are the heuristic over-firing on the approved bordered-card
depth — the pinned compare page trips *more* of them (40) with the same zero fundamentals — and its `cream-palette`
warning flags the deliberate brand `surface` token, the opposite of reflexive AI cream. The one C-specific quality
flag, `wide-tracking` on the hero eyebrow, was closed by aligning the eyebrow to the site-standard `0.18em` before
pinning. The motion pass measured a clean 6-element `sekFadeUp` entrance at 400/1000ms on ease-out-expo, every rung
on the committed ladder, `infiniteCount: 0`, `reducedMotionRespected: true`, nothing off-ladder. The fresh-context
adversarial pre-read, handed all four inputs, returned that the three maxed axes (type, motion, delight) carry no
fundamentals violation underneath them — "not a floor violation wearing a budget-max costume."

Post-selection, the page's two signatures were **extracted** so every future article references them rather than
re-authoring: the F5 editorial hero to `ArticleHero` (section pin `article-section-01`) and the S3 reading body to
`ArticleReadingBody` (section pin `article-section-02`). The re-pointed page is render-identical to the selected
variant. A restyle of either signature, or of the shared CtaBand / ContentCard / Footer this page composes,
propagates here by reference.

## Tokens and decisions it embodies

The page inherits the settled system unchanged: the warm `surface` cream field, Bitter display / Manrope body,
`primary` green reserved strictly for the starter-kit action, `secondary` lavender for on-dark pills and nav
hovers, and the shared `brand-anchor` CtaBand as the one dark moment. It honours the brand `button` rule (one
pill primary per surface, the green on-light palette supplied as data on the header/footer), the 0/2/4/pill
radius grid with no banned 6–16px middle band, and the committed 250/400/1000/1500ms ease-out motion ladder with
the reduced-motion collapse. Copy is term-bank clean (`voice.yaml`): the give-away register names the tool barely
until the reader wants it, and the invitation reads as an invitation, not a close — no banned vocabulary.

The `budget-profile` allocation, and the *why* of each level:
- **color-strategy: considered** — deliberately not maxed. The give-away reading experience needs a quiet warm
  field; green stays the reserved starter-kit action (drop-cap, hairline, pull-quote border, the header/footer
  CTA), one supporting family (lavender) sits only on nav hover, amber absent per I6. Maxing colour would fight
  the essay's required calm.
- **typographic-expression: maxed** — the page's earned noise. The composition spans a 5xl Bitter display title
  down through the 2xl pull-quote to xs meta, the sharpest role differentiation on the site, concentrated on the
  header/reading moment.
- **depth-materiality: considered** — framed material lead image, the dark invitation card, bordered keep-reading
  cards; no shadow stacking or z-layering. Depth is not where this page spends.
- **motion: maxed** — a staggered entrance across the hero's six elements on the sek stagger ladder, ease-out-expo,
  collapsed to 1ms under `prefers-reduced-motion`.
- **delight: maxed** — the drop-cap, the pull-quote, the entrance choreography, and the person-forward byline are
  the multiple composed editorial moments that earn the page's noise, none introducing a fundamentals violation.

Deliberate out-of-box departure (`variant-basis: out-of-box`): C pushes the maxed typographic/delight register
onto an *article* surface, which brand's `brandWeight` tiering reserves for its expressive-tier component surfaces
(button, toast, save-validator, and the like). This is a considered push, not a floor break — every fundamental
(contrast, on-token colour, legibility, radius grid, reduced-motion) is intact — and it treats the give-away essay
as the page's one earned moment. No brand-proposal was raised: the push reads as a legitimate page-signature choice
rather than durable pressure against a compiled contract value.

## Interactivity carried forward

None. The hero's entrance reveal and the body's drop-cap are pure CSS (keyframes and a `::first-letter` in the
extracted components' own scoped `<style>` blocks, the entrance gated to 1ms under `prefers-reduced-motion`), so
`interactivity-flags` is empty. Two production-port notes beyond the flags: the hero reveal is currently
**load-triggered** and a production build may choose to make it scroll-triggered (introducing an
IntersectionObserver — a deliberate JS addition at port time, not assumed here); and the placeholder lead image /
keep-reading thumbnails must be filled from the brand's material-warmth register (wood, craft, natural light), not
stock, per the `field` rule.

## Provenance

The layout descends from the article `wireframes/notes.md` surviving variant-c ("editorial wide header"), which set
the publication feel — lead image, byline, card-based keep-reading — as the page's frame, and left the load-bearing
threads this design honours: keep the invitation soft and late, keep the reading column as quiet as pruned
variant-a, source imagery from the material-warmth register, and handle keep-reading's sparse-to-full launch state.
The copy is the settled `pages/article/content-hierarchy.md` (the header, the four-movement essay drafted as
representative structure, the composite late invitation, the two-destination keep-reading). `sitemap.md` grounds the
page's purpose (give away the reasoning as standalone craft value; adoption a downstream side-effect) and its
composite-CTA-as-invitation placement; `section-families.md` designates the editorial hero an F5 variant and the
reading body the page-owned **S3** signature, both extracted here, and marks keep-reading an F4 content-card variant
and the invitation an F2 soft/late variant. The marketing `pillar-cluster-architecture-v1` grounds the page as the
keystone essay of the pillar cluster whose conversion job is trust, not a push. Brand `tokens.json`, `voice.yaml`,
and `rules.json` (via the compiled `design-contract.md`) ground the `--sek-*` family, the term-bank-clean copy, and
the button / radius / motion-ladder rules the budget is spent against.
