# Pin Rationale — compare-page-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and `meta.yaml`)
lives under `.context/` and whose rendered half (`playground/src/pages/website/pages/compare/designs/variant-b.astro`)
lives in the Astro tree, the two bound by `meta.yaml`'s `render-link`. `meta.yaml` also carries the graph
edges in its `child-references` key (the sections and the element this page composes), plus `page`,
`altitude`, `variant-basis`, `interactivity-flags`, `provenance`, and `budget-profile`.

## Why this one won

Out of a three-variant page fan-out — **A** in-box/quiet (restrained colour and motion, the matrix as the
least-noise legible furniture), **B** in-box/considered (the Free column tinted `primary-container` to read
as "the whole product", the boundary bar an earned signature moment), and **C** out-of-box/maxed (the
boundary bar as a hero device under a Bitter display line, the matrix in one elevated panel with a staggered
reveal) — the human selected **B** on sight as the best-looking. It best serves the page's `sitemap.md`
intent (predict the learning-and-cost boundary up front and pick a tier *without feeling upsold*): B makes
the one argument that matters — *free is the whole product* — land instantly through the tinted Free column
and the boundary bar, while keeping the honest, non-salesy register the brief demands. A under-spent the
page's single signature; C's hero treatment risked tipping the honest boundary toward a pitch.

Three refinements the human drove at the Phase 3 gate shaped the final:

1. **CTA rhythm.** The page ran darker-cream → lighter-cream → darker-cream, with the lighter middle band
   wrapping a dark CTA card — two nested containers doing one job. The try-first CTA band was moved onto the
   same `surface-variant` darker cream as the matrix above and the chooser below, so the dark card sits
   directly on the section colour and the doubled container is gone.
2. **One aligned grid, full width.** The matrix (and the whole page) had been juttering between section
   widths (intro `4xl`, matrix `5xl` centred, CTA `6xl`, chooser `4xl` centred). Every section was pulled to
   the `max-w-6xl` page spine, left-aligned, and the matrix's per-group floating cards were folded into one
   full-width aligned grid with Free/Paid download headers mirrored top and bottom — see `compare-section-01`
   for the matrix-level detail.
3. **Copy pass.** An em-dash-overuse advisory (8 in body copy) was closed by rewriting to periods, commas,
   colons, and parentheses; the intro display line became the two-beat "…a complete, usable product. Not a
   trial." An AA `low-contrast` finding on the matrix's absent-marks was closed by moving the tone.

The Phase-3 gate confirmed the page: after the fixes the floor carried **no fundamentals violation** (the
residual `nested-cards`, `tight-leading`, and `cream-palette` findings are the heuristic-on-the-comparison-grid,
the 1.2 leading on the shared display line, and the deliberate brand surface — all adjudicated fine and
consistent with the rest of the site); the motion pass measured a single on-ladder boundary-fill with
`reducedMotionRespected: true`; and a fresh-context adversarial pre-read on the final, extracted design read
it as an honest considered/in-box variant with the fundamentals intact.

## Tokens and decisions it embodies

The page is a **composition of the settled system plus one signature**, exactly as `section-families.md`
prescribes for compare (reuse F1/F2/F3/F4, design S1). It composes, by reference: the F3 `ProseBand` intro
(`home-section-03`), the S1 `CompareMatrix` signature (`compare-section-01`, designed and extracted this
session), the F2 `CtaBand` mid-page try-first band (`home-section-02`), the shared `Card` element in an
inline 2-up chooser grid (`starter-kit-element-01`), and the F1 `Footer` (`home-section-01`). Only the header
nav and the 2-up chooser grid are inline connective tissue. Because the shared families are referenced rather
than re-authored, a restyle of any of them — or of the extracted matrix — propagates to this page
automatically.

The page-level budget is **considered across all five axes**, matching the selected variant B: the noise is
concentrated on the S1 matrix signature (its tinted Free column, its boundary bar, the one load animation)
while F1–F4 stay the quiet shared system — the brand principle "the field is quiet; the moments earn their
noise" made structural. Green stays the reserved action colour (the Free download, the starter-kit CTA);
`primary-container` carries the "whole product" read; the paid route stays neutral. Radii sit on the
0/2/4/pill grid; motion is the single boundary-fill on the committed ladder, reduced-motion honoured. The
copy is term-bank clean and honest-boundary framed, with no banned vocabulary and no upsell.

This is an **in-box** page (`variant-basis: in-box`): it stays inside brand convention on every axis rather
than deliberately pushing past it — the right basis for a plugin-download hub whose whole job is to read as
honest, not as a sell.

## Interactivity carried forward

None. `interactivity-flags` is empty. The one animation (the matrix boundary-fill) is pure CSS in the
`CompareMatrix` component's scoped `<style>`, gated to 1ms under `prefers-reduced-motion`; the nav, docs,
download, and CTA links are static `<a href="#">` placeholders whose real destinations are wired per instance
at production-port time (free plugin → wp.org / freemium, paid → freemium, starter-kit CTAs → the starter-kit
page, docs → docs). No page-level JS behaviour is assumed. Any interactivity a composed child assumes would
be flagged on that child's own pin; none of the referenced children carry interactivity flags.

## Provenance

The page composes the settled `pages/compare/content-hierarchy.md` (the five content blocks: honest-boundary
intro, the grouped feature matrix, the try-first door, the which-tier chooser, and the docs/exits foot) laid
out from the compare `wireframes/notes.md` chosen variant-b. `sitemap.md` grounds the page's purpose (lay out
what free does fully vs what paid adds and route to the right download), its intent (predict the boundary,
pick without feeling upsold), and its downloads-in-the-columns / starter-kit-stays-primary-door structure;
`section-families.md` grounds the reuse plan (compose F1–F4, design S1). Discovery `foundation.md` grounds the
free-is-the-whole-product positioning and the provisional free/paid split; the marketing `conversion-hub-v1`
grounds the page's conversion role as the plugin-download hub that must not read as an upsell. Brand
`tokens.json`, `voice.yaml`, and `rules.json` (via the compiled `design-contract.md`) ground the `--sek-*`
token vocabulary, the term-bank-clean copy, and the AA / radius / motion-ladder / section-card rules the
considered budget is spent against.
