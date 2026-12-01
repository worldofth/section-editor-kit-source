# Wireframe notes — starter-kit

Loose layout-idea notes for the `starter-kit` page of the `website` target, from the wireframe session
that fanned grayscale layout variants into the playground. Cheap-and-divergent render stage: it lays out
the settled content from `../content-hierarchy.md` as neutral grayscale structure, nothing that carries
visual style. Colour, type expression, depth, motion, and delight are all held at their most restrained
level here; those decisions belong to the downstream `design` route.

The seven content blocks laid out are the priority guide's: hero (offer + `Download the starter kit`
CTA), what you get, the download-is-the-install mechanics, why start here (trust), after you install,
the plugin-only off-ramp, and the final CTA.

## Rendered variant (surviving)

### variant-b — Split hero + grids (chosen)

Rendered at `playground/src/pages/website/starter-kit/variant-b.astro`
(served: `http://localhost:5173/website/starter-kit/variant-b.html`).

A horizontally-split hero (offer and headline left, the `Download the starter kit` CTA in a distinct
right-hand panel), then what-you-get, the download-is-the-install mechanics, and the trust points each
rendered as a clean 3-across grid, with after-install and the plugin-only off-ramp paired in a
two-column row, closing on a full-width final-CTA band. The most compact and scannable of the three: it
fits the whole conversion argument into far less height than the funnel.

Chosen deliberately for its structural contrast with the home page's single-column narrative — the
different shape does signalling work, marking the conversion door as a distinct kind of surface from the
idea-led home entry while staying easy to read. Confirmed grayscale and deterministic under the
agent-browser render review.

## Divergent variants explored then pruned

### variant-a — Centred funnel (pruned)

A single stacked column, offer + CTA in the hero, every block a full-width alternating band, mechanics
and trust as stacked bordered rows. The calmest, most focused straight-down read, but the tallest — a
lot of scroll before the off-ramp and final CTA. Set aside in favour of variant-b's more compact grid
argument; it remains the safer fallback if the grid ever reads as too dense.

### variant-c — Sticky CTA rail (pruned)

A right-hand card kept the download CTA pinned while the left column scrolled the proof. Good in
principle for a conversion page (CTA always in reach), but on a page this length the rail left a large
empty right column once the proof ran long. Would earn its keep on a longer page; not here.

## Cross-page reuse (read before designing)

This page's sections belong to the cross-page section families mapped in `../../../section-families.md`
(base/variant/signature labels, the shared elements, and the system-first design build order). Design
the shared bases once and reference them rather than redesigning per page. Read that map before
designing this page.

## Open threads for the design stage

- Motion opportunities (flagged by the user, held out of the wireframe by design): the three 3-across
  grids (what-you-get, mechanics, trust) are natural places for a restrained staggered reveal to
  emphasise each point in turn, and the hero CTA panel is the page's primary expressive moment. The
  design stage decides the motion budget under the design-contract axes; recorded here so the intent is
  not lost.
- The `Download the starter kit` CTA appears three times (hero panel, and the final-CTA band; the rail
  repeat is gone with variant-c). Design confirms the hero panel is the single expressive primary.
- Placeholder block stands in for the logo; real assets are a design-stage concern.
- The plugin-only off-ramp is intentionally quiet and paired with after-install; design keeps it
  visually secondary so it does not compete with the primary download action.
