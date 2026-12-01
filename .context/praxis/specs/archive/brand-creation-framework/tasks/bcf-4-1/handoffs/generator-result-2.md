# Generator Result — bcf-4-1: Author 6 System framework definition files (iter-2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with one finding (Medium). The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### Medium Finding — colour-system Coverage map carries three lenses where four are required

The evaluator identified that `colour-system.md`'s Coverage map folded role-override rationale into the `seed-and-roles` lens rather than assigning it a dedicated lens id. The Facilitator notes paragraph correctly named all four decision surfaces (seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions) but the Coverage map only carried three lenses (`seed-and-roles`, `expression-axes`, `wcag-pairings`), creating a parity mismatch between the Coverage map (the authoritative contract for bcf-4-2's `coverage_lenses[]` arrays) and the Facilitator notes paragraph.

**Fix applied:** Split `seed-and-roles` into two lenses:

- `seed-and-brand-relevance` — the seed colour selection anchored to the Aaker-dimension-to-colour mapping; the brand-relevance rationale for the chosen seed; the ~26 algorithmically-derived roles in light and dark schemes
- `role-override-rationale` — cases where derived roles conflict with brand direction; the rationale for each override; override annotations per role preserved alongside the algorithmic baseline

The Coverage map now carries four lenses — `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings` — matching the four decision surfaces named in the Facilitator notes paragraph verbatim. No changes were made to the Facilitator notes paragraph or any other section of the file.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/colour-system.md` | Coverage map: split `seed-and-roles` into `seed-and-brand-relevance` + `role-override-rationale`; file grows from 23 to 25 lines |

## No Changes to Other Files

The remaining five framework definition files (`token-architecture.md`, `typography-system.md`, `spacing-shape-motion.md`, `imagery-iconography.md`, `components-and-rules.md`) are unchanged from iter-1. See `generator-result-1.md` lines 9–34 for the full iter-1 deliverable description and file list.

## Acceptance Reasoning (delta from iter-1)

The Acceptance Reasoning from `generator-result-1.md` lines 54–84 carries forward unchanged with one update to the Coverage map lens-id enumeration for `colour-system`:

**Coverage map lens ids (updated for colour-system):**
- `token-architecture`: `naming-grammar`, `tier-model`, `lifecycle`
- `colour-system`: `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings` ← updated (was: `seed-and-roles`, `expression-axes`, `wcag-pairings`)
- `typography-system`: `typeface-pairings`, `modular-scale`, `hierarchy-rules`
- `spacing-shape-motion`: `spacing-scale`, `shape-radius`, `motion-easing-and-duration` (exactly three, verbatim)
- `imagery-iconography`: `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`
- `components-and-rules`: `component-inventory`, `brandweight-tags`, `do-dont-pairs`

The colour-system Coverage map now carries four lenses matching the four decision surfaces named in the Facilitator notes paragraph. The parity mismatch surfaced by the Medium finding is resolved. All remaining Acceptance Reasoning claims from `generator-result-1.md` lines 54–84 are unchanged.

## Coordination notes

The colour-system lens-id update changes the canonical parity contract for bcf-4-2. The two new stable lens ids are `seed-and-brand-relevance` and `role-override-rationale`; `seed-and-roles` is retired. bcf-4-2's `coverage_lenses[]` arrays for colour-system must mirror the four new lens ids verbatim per the cross-source-schema-parity discipline (weight 5). All other lens ids across the five remaining frameworks are unchanged from iter-1 (see Coordination notes in `generator-result-1.md` lines 43–45).

## Lessons Applied

The `lessons` array in `tasks/index.yaml` for task bcf-4-1 is empty (`[]`). Carry-forward unchanged from `generator-result-1.md` lines 47–51.
