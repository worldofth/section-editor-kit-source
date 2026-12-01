# Wireframe notes — home

Loose layout-idea notes for the `home` page of the `website` target, from the wireframe session that
fanned grayscale layout variants into the playground. This is the cheap-and-divergent render stage: it
lays out the settled content from `../content-hierarchy.md` as neutral grayscale structure, nothing
that carries visual style. Colour, type expression, depth, motion, and delight are all held at their
most restrained level here by design; those decisions belong to the downstream `design` route.

The seven content blocks laid out are the priority guide's: identity anchor, composite starter-kit CTA,
the idea (meaning is the carrier of value), the four-beat how-it-works, value-preserved-upward, the
articles teaser, and the footer routes.

## Rendered variant (surviving)

### variant-a — Single-column narrative (refined, chosen)

Rendered at `playground/src/pages/website/home/variant-a.astro`
(served: `http://localhost:5173/website/home/variant-a.html`).

One constrained centred column, every block a full-width stacked band with alternating neutral fills so
each section reads distinctly. Top to bottom: a hero carrying the identity anchor only; a standalone CTA
band directly beneath it; the idea as a centred short-measure statement; how-it-works as a 2x2 grid of
the four mechanism beats; the value-preserved-upward payoff centred; the articles teaser as a single
card; and a footer band with the two secondary routes plus a repeat of the starter-kit CTA.

This is the refined result of the session's convergence (see below): variant-a's calm vertical read was
preferred overall, variant-b's grid was grafted onto how-it-works, and the composite CTA was lifted out
of the hero into its own band while keeping its high (block-2) priority. Confirmed grayscale and
deterministic under the agent-browser render review.

## Divergent variants explored then pruned

Two sibling variants were fanned out alongside variant-a to let the structural choices read against each
other, then pruned once variant-a was chosen. Their ideas are recorded here so the exploration is not
lost; the fastest way to revisit either is to re-render it from this description.

### variant-b — Split hero + grid (pruned)

A horizontally-split hero (identity in a left column, the composite CTA as a distinct right-hand panel)
and the four mechanism beats as a 2x2 grid. The hero split was not carried forward, but its 2x2 grid for
how-it-works was the strongest single idea of the fan-out and was grafted into variant-a.

### variant-c — Rail + scrolling column (pruned)

A two-column page: a narrow left rail holding the identity anchor and the composite CTA, kept visually
anchored (sticky) beside a right column that scrolled the idea, a four-across how-it-works row, the
payoff, and the articles. Tested keeping the CTA persistent next to the narrative. Not carried forward:
the single-column narrative read cleaner for this page's continuous top-to-bottom argument, and the
separated-but-in-flow CTA band in variant-a met the "CTA distinct from the hero" intent without the
two-column rail.

## Cross-page reuse (read before designing)

This page's sections belong to the cross-page section families mapped in `../../../section-families.md`
(base/variant/signature labels, the shared elements, and the system-first design build order). Design
the shared bases once and reference them rather than redesigning per page. Read that map before
designing this page.

## Open threads for the design stage

- The starter-kit CTA appears twice (its own band high on the page, and repeated in the footer); the
  design stage should confirm both touchpoints are wanted and style the primary one as the page's single
  expressive moment.
- The four how-it-works beats each carry a "How it works ->" link to the deeper page; the design stage
  decides how that link reads within each grid cell.
- Placeholder blocks stand in for the logo and the article image; real assets are a design-stage concern.
