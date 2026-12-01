# Task Creation Result — srf-3-review

## Task overview

srf-3-review is the phase-review task for Phase 3 (DocsLinks → keyed array). It runs after srf-3-1 and gates the phase boundary before Phase 4 (the free `Strings` reshape) begins. Phase 3 is the spec's **first reshape** and an explicit review trigger — the array + `entries()` + `ArrayRegistry`-getter + `DocsLinks::get('key')`-call-site shape landed by srf-3-1 is the pattern Phases 4–5 mirror across the 136-string `Strings` classes, so this review is a pattern-setter check, not only a per-task correctness check. It uses the review pipeline shape (review → human-decision → review-fix → documentation), depends on srf-3-1, and requires human review.

## Template catalogue patterns referenced

The review pipeline is built from `templates/base/review-pipeline.yaml`. The four step prompts adapt:

- `review/prompt.md` adapts `templates/review/phase-review.md` (single-phase variant). The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is reproduced verbatim, with Phase 3 focus areas layered on and a Phase 3-specific appendix (DocsLinks slug-parity table + completeness-sweep result + `.pot` byte-diff) placed after Section 3 — mirroring how srf-2-review carried its `.pot Baseline Verification` appendix. The spine is not collapsed into a flat findings list.
- `review/human-decision.md` adapts `templates/review/human-decision.md`, keeping the three sequential decision gates intact.
- `review/review-fix.md` adapts `templates/review/review-fix.md` (minimal — the template is already generic), with the scope-already-decided directive so it honours the human-decision handoff rather than re-asking.
- `documentation/prompt.md` uses `templates/documentation/review.md` (the review-task variant whose `review_handoff` / `human_decision_handoff` / `review_fix_handoff` / `task_status_intent` context contract matches this pipeline), NOT `standard.md`.

## Validations rationale

`[]` — a review task runs no code gate of its own; it re-runs the phase's `php-test` gate as part of its Validation step (recorded in `## Validation Results`) rather than declaring it as a task validation, matching srf-2-review. The review additionally regenerate-and-diffs the `.pot` files to independently confirm byte-identity, and runs the completeness sweep itself rather than trusting srf-3-1's handoff count.

## Prompt design choices

The review prompt is optimised to reality-test the reshape *shape*, not just the slugs. Its focus areas map one-to-one onto srf-3-1's acceptance contract: trait consumption (no memoization, `entries()` built at call time, `fieldTypeAnchor` the one closure), `refactors-replace` (no old method survives), the inventory-independent completeness sweep reaching zero **including the 11 Strings.php docblocks** (the enumerate-then-reconcile failure mode made explicit, since a reconciliation that lands in prose but not the greppable artefact is the precise miss the prescribed lesson guards), byte-identical slug parity, and `.pot` byte-identity as the non-i18n objective proof. The Phase 3-specific appendix carries the three artefact-verification records (slug-parity table, sweep counts, `.pot` diff) that do not fit cleanly as peers of the three spine sections. The human-decision prompt's BLOCK examples name the pattern-poisoning failures specifically (a memoized `entries()` propagating to the i18n reshape; a `.pot` that no longer regenerates byte-identically) so the human weighs a Phase-3 defect at its true cross-phase blast radius.

The Template Catalogue gate is primed with a concrete candidate: srf-3-1 adapted `refactor.md` for a container-swap-retains-keys shape (method-names-become-array-keys, no rename ledger) distinct from refactor.md's existing deletion-list and rename-ledger sub-variants — a plausible codification now that the first reshape is done and Phases 4–5 will repeat it.

Context files: none staged (empty `context[]`); the review reads the phase's handoffs (`handoffs: all`) and the live diff at runtime.

## Concerns and risks

Low. The review shape is proven (srf-2-review is the direct precedent) and the phase under review is a single-file conversion with an objective completeness sweep and a byte-identical `.pot` guard, so findings are likely to be crisp and few. The one risk the prompt hardens against is a reviewer treating the phase as an ordinary per-task check and under-weighting the pattern-setter dimension — the "Why this phase carries extra review weight" section and the pattern-poisoning BLOCK examples counter that. No predecessor deviations bear on the review authoring.
