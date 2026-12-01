# Pin Rationale — starter-kit-section-02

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

The **unified 3-up card grid** (`CardGrid`), the F4 base — extracted from the pinned starter-kit page
design (`starter-kit-page-01`) and then abstracted at the human's direction. The page's three grids —
"what you get", the numbered "download is the install", and "why start here" — are not three separate
sections; they are **this one section with different content and a different card variant**. Recognising
that collapses three near-duplicate section designs into one reusable base, and mirrors the production
reality: one card-grid section filled with data.

## Tokens and decisions it embodies

`variant-basis: in-box`, budget mostly considered. The section is content-agnostic: it slots an
`eyebrow` (a `primary` uppercase label), a `heading` (Bitter `3xl`), and the three `cards`, and bakes
the 3-up layout (`max-w-6xl px-6 py-20`, `md:grid-cols-3`). Two decisions carry the abstraction:

- **Subgrid tracks.** The grid uses `md:grid-rows-[auto_1fr]`, which serves both card variants from one
  config: a subgrid-ready card (the plain light card) spans both rows and its title/body bands align
  across the three; a card that occupies only the auto row (were a non-subgrid card used) still stretches
  to equal height. So alignment and equal height come for free regardless of the card variant fed in.
- **Staggered reveal.** A three-up staggered entrance on the `sek` motion ladder runs via an is:global
  `.card-grid` block with `nth-child` delays and a `prefers-reduced-motion` collapse — the static-subset
  way to stagger cards across the slot boundary (a component cannot pass a per-instance stagger class).
  `motion` considered; `delight` restrained (the grid is a quiet proof surface; the noise lives in the
  hero and the convert band).

The band background and the card fill are **not** the section's concern — the composing context sets the
band (tinted or light) and the `--sek-card-surface` card-fill data, which is what lets one grid serve the
light-card grids and the warm numbered grid alike. `child-references` is empty because the cards are
projected by the composing page into the `cards` slot, not owned by this section.

## Interactivity carried forward

None. `interactivity-flags` is empty — static layout with a CSS entrance reveal, no client JS.

## Provenance

- **`tokens.json` / `voice.yaml` / `rules.json`** — the surface/type tokens, the section-heading voice,
  and the card-grid/section-card rules.
- **`design-contract.md`** — the budget axes and craft floor.
- **`sitemap.md` / `section-families.md`** — the page purpose and the F4 card-grid family this is the base
  of.
- **`content-hierarchy.md` / `wireframes/notes.md`** — the grid blocks' content and the 3-across grid
  layout from the chosen wireframe, including its flagged staggered-reveal motion opportunity.
