# Generator Result — ds-4-1 (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict
`iterate` with one qualitative finding: the field-UX capture family's "topped up
per-type" convention was not actually documented in `RECIPE.md` — only a one-line
comment inside `manifest.yaml` (`# Field UX — representative set (topped up per-type by
ds-6-1/ds-8-1; see RECIPE.md)`) forward-referenced RECIPE.md for the explanation, but
RECIPE.md contained no such note, leaving a dangling cross-reference. iter-1's
deliverable is preserved at `generator-result-1.md`; this handoff documents only the
delta.

## What Was Fixed

### The single evaluator finding — "field-UX per-type top-up convention not documented in RECIPE.md"

Added a new paragraph to `docs-site/src/assets/screenshots/RECIPE.md`, under the
"Manifest schema" section, titled **"Field UX representative set"** (inserted
immediately before the existing "The `consumedBy` convention" paragraph, so it lives
alongside the other schema-adjacent conventions). The new paragraph states explicitly:

- The three `field-ux-*` records in the draft (`field-ux-post-object`,
  `field-ux-wysiwyg`, `field-ux-select`) are a deliberately small, representative
  sample — one shot per rich-field category (relational/compound, rich-text,
  closed-choice) — not a shot per field type.
- The field-types reference has roughly 43 field types; this manifest intentionally
  does not carry 43 `field-ux-*` records.
- Top-up is expected and mechanical: the first time a later reference-page task
  (ds-6-1, ds-8-1, or any task authoring a field type's own reference page) needs a
  dedicated shot for a specific field type, it adds a new manifest record for that
  type following the existing "To add a new record" convention (an `id` like
  `field-ux-<field-type>`, sourced from the same premium showcase editor used by the
  existing three) — rather than reusing one of the three representative shots for an
  unrelated type or silently going without a capture.
- The three existing representative entries stay as-is; top-up is additive.

This closes the dangling cross-reference: `manifest.yaml`'s comment (line 155, unchanged
in this iteration) says "see RECIPE.md," and RECIPE.md now has exactly that content to
point to. No change was needed to `manifest.yaml` itself — the evaluator's finding was
about the missing destination content, not the pointer's wording.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/RECIPE.md` | Added the "Field UX representative set" paragraph under "Manifest schema," documenting the intentional-partial-set + per-type top-up convention that `manifest.yaml`'s comment forward-references. |

`manifest.yaml` is unchanged in this iteration — verified via re-reading the full file;
no edit was warranted since the finding was scoped to RECIPE.md's missing content, not
the manifest's comment or record shape.

## No Changes to Other Files

Every other file and decision from iter-1 is unchanged — see `generator-result-1.md`
lines 1–118 in full: the manifest's 23 records (all six families plus the three
confirmed premium admin surfaces), the recipe's determinism/path/interaction/one-stack
sections, and the three documented "Known gaps for ds-4-2" all carry forward verbatim.

## Verification (re-run this iteration)

- Re-parsed `manifest.yaml` via
  `node -e "const y=require('/data/projects/wp-component-editor/docs-site/node_modules/yaml'); ..."`
  (absolute `node_modules` path, per iter-1's own recorded friction) — parses cleanly,
  23 records, all unique `id`s, all six required fields (`id`, `description`,
  `source{url,viewport,selector,reducedMotion}`, `path`, `consumedBy`) present on every
  record.
- `rg -in "field-ux|field ux|per-type|per type|representative" docs-site/src/assets/screenshots/RECIPE.md`
  now returns the new "Field UX representative set" section's five lines plus the
  pre-existing wysiwyg-scoping incidental hit — confirming the previously-dangling
  cross-reference now resolves to real content (the evaluator's own reproduction
  command, re-run post-fix).
- `git status --porcelain` shows only `docs-site/src/assets/` as untracked (containing
  the two deliverable files) among files this task owns; no other source file was
  touched.

## Deviations

None. The fix is additive prose in RECIPE.md exactly where the evaluator's suggestion
proposed it (a new heading folded into the Manifest schema section); no schema field,
manifest record, or other RECIPE.md section was altered.

## Lessons applied

Carry-forward unchanged from `generator-result-1.md` lines 100–117
(`test-failures-never-out-of-scope` gated the YAML-parse re-verification before
declaring done; `spec-assumption-verification` was not newly invoked this iteration
since no new assumption was introduced). Newly applied this iteration:
`handoff-runtime-read` (weight 5) — re-read both `generator-result-1.md` and
`evaluator-result-1.md` at runtime before editing, rather than trusting a stale mental
model of what iter-1 shipped, and confirmed the fix against the evaluator's own `rg`
reproduction command rather than declaring done on inspection alone.
