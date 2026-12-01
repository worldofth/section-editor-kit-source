# Wireframe notes — starterkit / showcase

Loose layout-idea notes from the first wireframe session for the starter kit's single `showcase`
page. Grayscale, structure-only exploration of how the 12 settled content blocks
(`../content-hierarchy.md`) group and lay out — no colour, type expression, depth, motion, or
delight (all held at the `restrained` level of every `design-contract.md` axis). Styling is the
`design` route's job downstream; these notes record what each variant explored, not a converged pin.

The page's whole job (per `../../../sitemap.md`): show SEK's full field vocabulary working in a *real
theme* by composing 12 section types that together exercise every field type the kit ships. The
governing layout tension is **density** — twelve heavy, structurally different blocks that must read
as one real theme rather than a field-type checklist. All three variants were grounded in the
fictional Fieldwork studio demo content, not lorem.

## Chosen direction

**variant-b — "Magazine, varied widths"** is the chosen layout. Width variation carries the density:
the page never becomes twelve identical stacked bands.

## Rendered variants (Astro tree — the two-tree split's rendered half)

Built under `playground/src/pages/starterkit/pages/showcase/wireframes/`, served at
`http://localhost:5173/starterkit/pages/showcase/wireframes/<variant>.html`.

- **variant-a.astro — "Continuous editorial spine"** — every block a full-width horizontal band in
  one centred column, fills alternated white/gray-100, hero and showreel full-bleed. The calm
  long-read reading. Tradeoff: at 12 heavy blocks it runs very tall (~5,600px) and the pricing/team
  blocks feel stretched as single-column stacks. Not chosen — density efficiency lost.

- **variant-b.astro — "Magazine, varied widths"** — CHOSEN. Split hero (text-left / image-right so
  the headline + CTA anchor without a tall empty backdrop); feature-highlights, team, pricing, and
  related-articles as 3-up card grids; testimonial and find-us as two-column pairings; FAQ with a
  left tab-rail; **job-listing + event paired into a single two-column rhythm row** (two different
  block types sharing one band — the sharpest density move); full-bleed dark showreel (block 3) and
  dark reusable-callout (block 12) bookending the page. Reads as one varied real theme. Kept as-is
  this session — the job+event pairing and 50/50 hero split were reviewed and accepted (unequal
  job/event card heights noted and tolerated for a wireframe).

- **variant-c.astro — "Catalog with sticky section index"** — persistent left rail jump-index across
  all 12 sections, content column of labelled cards each tagged with its field-type list (e.g.
  `number · button-group · switch · checkbox · color · link`). Makes the field-vocabulary-showcase
  intent the most legible of the three — you see the palette enumerated. Not chosen: reads more like
  documentation than a real theme, working against the sitemap's "trust this is a real theme to
  build on" intent. Worth remembering as a reference if a docs/reference surface ever needs this
  page's content.

## Notes carried forward for the `design` route

- The full-bleed dark bands at block 3 (showreel) and block 12 (callout) are load-bearing rhythm
  anchors in B — they bookend the page and break the light card-grid pulse. Keep them.
- Field-output framing (the wireframe's guiding lens, from content-hierarchy): render each field's
  *stored output*, not its editor control — range as a band, switch as a badge, checkbox as a ticked
  list, radio as a selected dot, select as tags. B's blocks are laid out to carry those output forms.
- The job+event paired row saves vertical space but leaves unequal card heights; a design pass may
  want to balance them (equal-height, or reflow at a breakpoint).
- variant-c's per-section field-type tags were a wireframe scaffolding aid only — not part of the
  real theme's content; do not carry them into a styled design.
