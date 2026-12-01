# Pin Rationale — home-section-04

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key; `meta.yaml`'s `child-references` carries
the graph edge to the E1 point-card element. This is the F4 card-grid family — home's "How it works"
mechanism variant — the fourth section promoted out of the settled home design.

## Why this one won

An extraction, not a fan-out selection. Home's mechanism grid was settled in `design-c`: a left rail
carrying the section heading (a green eyebrow plus a Bitter h2) beside a 2-up grid of numbered
point-cards, each stating one mechanism beat and linking onward to the How it works page. It was
extracted as the F4 workhorse because it is where the E1 point-card first earns a shared component,
composed here four times over — the framework's first section to reference a **repeated** child
element.

The extraction was a **pure visual no-op**: re-composing the section to compose four shared
`PointCard`s left the full home render byte-identical (0 differing pixels, ImageMagick AE).

This is home's F4 **variant** (2-up, left rail, numbered cards, links), not a cross-page card-grid
base: the static subset cannot parameterise a grid's column count as a prop, and the other pages' grids
(3-up starter-kit grids, the compare chooser) differ in column count and rail, so they reuse the shared
E1 point-card in their own layouts rather than this exact section. Home's content and placement are
therefore baked here; consistency travels through the referenced point-card, whose restyle propagates
into this grid automatically.

## Tokens and decisions it embodies

The section heading eyebrow is `text-primary` — the green identity accent naming the mechanism — above
a `2xl` Bitter h2. This is the one place the grid spends colour; the cards themselves stay neutral
(`surface-variant` tint, `outline-variant` borders) so the field reads quiet and the heading earns its
accent. The numbered 01–04 badges are the grid's composed delight moment — the sequence marker that
carries "four mechanisms from one idea" as a countable rhythm. 4px radius throughout, on the 0/2/4/pill
grid. Amber absent per invariant I6.

Budget allocation, per axis:

- **color-strategy: considered** — the primary-green eyebrow accent on the heading against neutral
  cards; a disciplined single-accent play.
- **typographic-expression: considered** — a clear multi-tier hierarchy (2xl heading, lg card titles,
  sm body).
- **depth-materiality: considered** — the point-cards' 4px radius plus a single shadow/hover-lift cue.
- **motion: considered** — the cards' functional hover transitions (translate + shadow) on the token
  ladder.
- **delight: considered** — the numbered 01–04 badge sequence, a composed moment across the grid.

In-box — home's instance of the shared card family.

## Interactivity carried forward

None in the JS sense. The section's only motion is the point-cards' CSS hover transitions; no
JavaScript is assumed, so `meta.yaml`'s `interactivity-flags` is empty. The per-card "How it works"
links and the heading are plain anchors/markup; the links' real destinations (the How it works page and
its deeper articles) are wired at production-port time.

## Provenance

Grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the primary accent, the neutral
card colours, the radius, and the motion tokens; brand `voice.yaml` for the mechanism-beat copy register;
brand `rules.json` for the `section-card` grouping rule the cards follow; the target `sitemap.md` for
the How it works destination the cards route to; `section-families.md` for the F4 family definition and
home's 2-up variant role; the home `content-hierarchy.md` (block 4) for the four mechanism beats; the
marketing `pillar-cluster-architecture-v1` session for the chain-walk derivation of those beats from the
pillar; and the generated `design-contract.md` for the budget-axis vocabulary. The settled treatment
descends from the `design-c` home render.
