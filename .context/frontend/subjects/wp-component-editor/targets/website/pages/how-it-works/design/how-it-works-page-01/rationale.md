# Pin Rationale — how-it-works-page-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and `meta.yaml`)
lives under `.context/` and whose rendered half (`playground/src/pages/website/pages/how-it-works/designs/variant-c.astro`)
lives in the Astro tree, the two bound by `meta.yaml`'s `render-link`. `meta.yaml` carries the graph edges
in its `child-references` key (the spine section plus the shared CtaBand and Footer), plus `page`,
`altitude`, `variant-basis`, `interactivity-flags`, `provenance`, and `budget-profile`.

## Why this one won

Out of a three-way page fan-out — **A (quiet system spine)**, **B (editorial spine)**, and **C (branching
spine, out-of-box)** — the human chose **C** on sight. A undersold the signature (its badges were so quiet
the spine barely carried the argument) and B, while the most readable, kept the mechanisms as a flatter
editorial list. C won because it makes the page's thesis *structural*: "four properties follow from one
decision" becomes a spine that branches from a single green origin node and converges into a green payoff
node, so the layout argues the point the copy makes. It is the strongest match to the page's intent — the
differentiating-mechanism explainer that doubles as the article-marketing landing.

The page is mostly assembly around that one signature. The header nav and the intro opener (which carries
the page's single `<h1>` at the `5xl` ramp step) are inline page furniture; everything below is composed by
reference: the **mechanism spine** (`how-it-works-section-01`, the page's S2 signature, extracted so it can
be explored and restyled in isolation), the shared **F2 CtaBand** (`home-section-02`) as the single
foot-of-page conversion CTA, and the shared **F1 Footer** (`home-section-01`). A restyle of any of the
three propagates back into this page automatically.

One session decision shaped the composition: the value-preserved payoff was folded into the spine as its
terminal node rather than kept as a separate dark band, because a second `brand-anchor` band directly above
the dark CtaBand read as a duplicate conversion surface and blurred the payoff's job (concluding the
mechanism) with the CTA's (converting). Folding it in — as a light `primary-container` node that bookends
the green origin — makes the payoff read as the conclusion of How it works, and leaves the dark CtaBand
unambiguously the separate convert-now moment.

## Tokens and decisions it embodies

The page spends a maxed budget on all five axes (`variant-basis: out-of-box`). `color-strategy: maxed` —
the full on-token family plays a compositional role (green identity bookends, lavender mechanism markers,
`brand-anchor` spine and dark CtaBand/Footer, `primary-container` payoff, warm neutrals), with green held to
identity and the single starter-kit action. `typographic-expression: maxed` — the composition spans the
ramp from the `5xl` Bitter intro headline down to `sm` eyebrows and labels, a full display-to-support
contrast the section alone (topping at `2xl`) does not reach. `depth-materiality: maxed` — layered ring
badges, lifted cards, dark landing cards, all on the 0/2/4/pill grid with no banned mid-band radius.
`motion: maxed` — the spine's 6-element staggered reveal on the committed ladder, `reducedMotionRespected`.
`delight: maxed` — the branch-from-one-node concept, the green bookends, and the sequential reveal are the
composed moments, concentrated on the signature where the page's noise is earned.

The copy is term-bank clean (`voice.yaml`) — "Inactive Fields", "lost values", no banned vocabulary — and
the single page CTA (`Get the starter kit`) sits at the foot per `sitemap.md`, with the mechanism sections'
"Read the article →" links kept as in-section content, never competing with the page's one conversion
action. Component treatments follow the brand `section-card`, `button` (pill primary, one per surface), and
motion-ladder rules via the compiled `design-contract.md`.

## Interactivity carried forward

None. The page ships zero client JS: its only motion is the spine section's CSS entrance reveal
(reduced-motion-safe), and the header nav is static markup. `interactivity-flags` is empty. Production-port
notes live on the child pins — e.g. the spine's optional scroll-triggered reveal (`how-it-works-section-01`)
— rather than here.

## Provenance

`sitemap.md` grounds the page's purpose (explain the mechanism that sets SEK apart; route readers into the
articles), its intent, and the article-links-not-CTA / single-foot-CTA separation. The layout descends from
`pages/how-it-works/wireframes/notes.md` (the chosen "numbered stepper"), and the copy from
`pages/how-it-works/content-hierarchy.md`. `section-families.md` sets the reuse map this page assembles from
— reuse F1/F2, design the S2 spine. Marketing `pillar-cluster-architecture-v1` grounds the article-marketing
landing role and `conversion-hub-v1` the page's conversion position (warm the reader, convert at the foot);
discovery `foundation.md` grounds the page's audience and intent. Brand `tokens.json`, `voice.yaml`, and
`rules.json` — via the compiled `design-contract.md` — ground the token family, the term-bank-clean copy,
and the component and budget rules the design is measured against.
