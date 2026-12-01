# Session 012: ds-4-1 Documentation — Screenshot manifest schema + reproducible-recipe doc

**Task**: ds-4-1 — Screenshot manifest schema + reproducible-recipe doc  
**Complexity**: 1 hour  
**Phase**: 4 (Screenshot manifest + capture)  
**Status**: Passed

## What Happened

This was a documentation step following a generator–evaluator cycle that produced the screenshot manifest and capture recipe contracts for Phase 4's capture pass (ds-4-2). The generator ran twice due to an evaluator finding in iteration 1; the evaluator passed on iteration 2.

### Implementation Summary

The task authored two new files under `docs-site/src/assets/screenshots/`:

1. **manifest.yaml** — A structured capture registry containing 23 draft records (one per capture family in the plan's draft set), each carrying six required fields: `id`, `description`, `source` (with sub-fields `url`, `viewport`, `selector`, `reducedMotion`), `path`, and `consumedBy`. The manifest covers all capture families named in the plan's §6 "Screenshots — major deliverable": editor states (6), nesting expansions (3), field UX representative set (3), lost values (1), source view (1), undo/redo (1), live preview (1), Config Editor admin UI (2), premium admin surfaces (3), and frontend render (2).

2. **RECIPE.md** — A reproducible-capture procedure document that explains the manifest schema (field definitions and add-record convention), the load-bearing determinism rule (agent-browser `set media reduced-motion` before any navigation), the screenshot command discipline (absolute paths, `--full` flag position), interaction discipline (snapshot -i first, -s scoping for wysiwyg editors), one-stack-at-a-time guidance, and a closing "Known gaps for ds-4-2" section naming three places the draft manifest made best-guess choices rather than verified claims.

### Iteration Context

**Iteration 1** (generator-result-1.md + evaluator-result-1.md):
- The generator authored the full manifest (23 records) and recipe in good shape.
- The evaluator flagged one qualitative finding: the field-UX family's "topped up per-type" convention was referenced by a comment in manifest.yaml but never documented in RECIPE.md itself, leaving a dangling cross-reference.
- Verdict: iterate (back to generator).

**Iteration 2** (generator-result-2.md + evaluator-result-2.md):
- The generator added a new "Field UX representative set" section to RECIPE.md under "Manifest schema," explicitly documenting that the three `field-ux-*` records are a deliberate representative sample (one per rich-field category), not a shot per field type; that the reference pages do not get 43 field-UX records; and that per-type top-up is additive and mechanical when later reference pages (ds-6-1, ds-8-1) need dedicated shots for specific field types.
- This resolved the dangling cross-reference: manifest.yaml's comment "see RECIPE.md" now points to real content in RECIPE.md.
- Evaluator re-verified the YAML parse (23 records, all six required fields present, unique IDs), confirmed the missing documentation was added, and ran the same grep verification command used in iteration-1's finding to confirm the content now exists.
- Verdict: pass (iteration 2).

### Files Changed

**In-repo changes (git-tracked):**
- Task-folder handoffs (`ds-4-1/handoffs/index.yaml`, generator results, evaluator results, process reflections)

**In `docs-site` (git-tracked):**
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml` — New file. 23 draft capture records, all six required fields present on every record, no duplicate IDs.
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/RECIPE.md` — New file. Reproducible capture procedure, including the manifest schema, determinism rule, screenshot/interaction discipline, and known gaps.

### Manifest as a Coordination Anchor

The manifest is consumed by ds-4-2 (the capture pass) as its authoritative capture list. It is also referenced by content phases ds-6-1, ds-7-1, and ds-8-1 via the `consumedBy` convention. The two key contracts documented in RECIPE.md are:

1. **Field-UX top-up convention**: The three existing entries (`field-ux-post-object`, `field-ux-wysiwyg`, `field-ux-select`) are a deliberately small, representative sample — one per rich-field category, not one per ~43 field types. Later phases should add new records following the "To add a new record" convention when a field type's own reference page needs a dedicated shot.

2. **consumedBy convention**: Each manifest record names the reference page(s) that consume it, using best-guess routing for content phases that haven't run yet and empty `[]` for entries with no identified consumer. This is a two-way index that helps ds-6-1/ds-8-1 quickly find which captures they should reference.

These conventions ensure the capture list stays coherent as downstream phases add per-type shots, and that content authors can navigate from a reference page back to its related captures.

### Assumption Validation Log

The spec does not have an Assumption Validation Log section in `spec.md`. No AVL audit was required.

### Deviations

The evaluator returned no deviations in iteration 2. The three documented best-guesses recorded in RECIPE.md's "Known gaps for ds-4-2" section are not deviations but honest documentation of where the draft manifest made informed choices rather than verified claims: the Config Editor section handle in one URL (`hero`), the absence of a stable `data-section-id` anchor on frontend renders, and the free showcase's Fieldwork post ID (sidestepped by using the new-page URL for the empty-state shot instead of guessing a post ID).

## Lessons Applied

The task's prescribed lessons array was empty (no specific lessons were named in the task briefing). One universal lesson shaped the work throughout:

**test-failures-never-out-of-scope** (weight 5): The acceptance gate required parsing the manifest as valid YAML with all 23 records carrying all six required fields. The generator (iteration 1) and this documentation step (iteration 2) both ran programmatic verification via `node_modules/yaml` with absolute paths, checked record completeness independently (not by eye), verified no duplicate IDs, and did not declare done until the check passed green.

Additionally, the generator applied `spec-assumption-verification` (weight 5) in spirit: rather than assume plausible frontend selectors or Config Editor query params, it traced the live source code and research documentation before committing field values to the manifest.

## Implementation Audit

- Manifest YAML parses cleanly; `node -e "const y=require(...yaml); const d=y.parse(...); ..."` confirms 23 captures, all six fields present on each record, no duplicate IDs.
- RECIPE.md's "Field UX representative set" section (lines 34–44) explicitly documents the per-type top-up convention, resolving the dangling cross-reference.
- `git status --porcelain` shows `docs-site/src/assets/` as untracked (new directory tree containing manifest.yaml and RECIPE.md) plus task-folder bookkeeping (handoffs/). No other source file, page edit, or stray build output.
- The two deliverable files total 25k, both readable plain-text (YAML + Markdown).

## Summary

ds-4-1 passed both evaluation phases. The manifest and recipe are now ready for ds-4-2 (the capture pass) to use as the authoritative capture list. The manifest names every family in the plan's draft set, the recipe documents the reproducible procedure, and both documents are cross-linked and complete.
