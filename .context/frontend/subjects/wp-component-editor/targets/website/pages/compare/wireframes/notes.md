# Wireframe notes — compare

Loose layout-idea notes for the `compare` page of the `website` target, from the wireframe session that
fanned grayscale layout variants into the playground. Cheap-and-divergent render stage: it lays out the
settled content from `../content-hierarchy.md` as neutral grayscale structure, nothing that carries
visual style. Colour, type expression, depth, motion, and delight are all held at their most restrained
level here; those decisions belong to the downstream `design` route.

## Content-model rework during this session

This session began against an earlier content-hierarchy that described free and paid as two prose tier
blocks, and an initial fan-out (side-by-side tier cards, stacked tier bands, a boundary continuum) was
built against it. Mid-session the content model changed: the page should instead list every feature,
grouped by capability area, with each feature marked free or paid and each group linking to its docs
page. That is a content change, not just a layout one, so the session dropped back to the
content-hierarchy stage and reworked block 2 into a grouped feature matrix (see the revised
`../content-hierarchy.md`), then re-fanned the wireframe against it. The five content blocks laid out
are now: intro/honest-boundary, the grouped feature matrix (free vs paid, per-group docs links, tier
downloads in the columns), the starter-kit try-first door, the which-tier chooser, and the docs/exits.

## Rendered variant (surviving)

### variant-b — Grouped cards with in-card matrix (chosen)

Rendered at `playground/src/pages/website/compare/variant-b.astro`
(served: `http://localhost:5173/website/compare/variant-b.html`).

An intro band; then the feature comparison as a boundary continuum bar (free scope, the boundary, paid
extends) above an aligned Free/Paid download header and a stack of per-group cards, each card carrying
its group name, a `docs ->` link, and its own Free/Paid matrix with the Free column shaded and ✓/-
marks; then the starter-kit try-first band, the which-tier chooser, and the docs/exits foot.

This is a convergence of two fanned variants: it takes variant-b's per-group card separation (each
capability area a distinct object with its own docs link) and grafts in variant-c's in-card Free/Paid
matrix, shaded Free column, and boundary continuum bar. The result lands more cleanly than plain
variant-c: the card separation between groups reads well while the matrix keeps the free/paid boundary
legible feature by feature. Confirmed grayscale and deterministic under the agent-browser render review.

## Divergent variants explored then pruned

### variant-a — Check-column table (pruned)

A single Feature x Free x Paid table with group sub-header rows and ✓/- marks, downloads in the column
heads. The clearest conventional matrix, but a single long table lost the group-as-object separation the
card model gives; its column-matrix legibility survives in the chosen hybrid.

### variant-c — Boundary bar + shaded columns (pruned)

The same matrix as one continuous table, with the boundary continuum bar on top and a shaded Free
column. Its two ideas (the boundary bar and the shaded Free column) were the ones grafted into the
chosen variant-b; as a standalone it lacked the per-group card separation the user preferred.

(Also set aside earlier: the pre-rework tier-prose variants — side-by-side tier cards, stacked tier
bands, and a boundary continuum of the two tiers — which were built against the old content model and
replaced when the content dropped back to the grouped feature matrix.)

## Cross-page reuse (read before designing)

This page's sections belong to the cross-page section families mapped in `../../../section-families.md`
(base/variant/signature labels, the shared elements, and the system-first design build order). Design
the shared bases once and reference them rather than redesigning per page. Read that map before
designing this page.

## Open threads for the design stage

- The boundary continuum bar is the page's signature device and a natural (restrained) motion surface,
  the same way how-it-works' spine is; design sets the motion budget under the design-contract axes.
- The free/paid split is provisional (per the foundation): the Teams-and-scale card is the only paid
  group and its features are placeholders until the split firms up. Design should keep it visually
  secondary and not overstate it.
- Each group card links to its own docs page; design decides how the `docs ->` link and the shaded Free
  column read expressively without turning the matrix into an upsell.
- The tier download links live in the aligned column header per the sitemap (free -> wp.org/freemium,
  paid -> freemium); the starter kit stays the primary door in its own block below.
