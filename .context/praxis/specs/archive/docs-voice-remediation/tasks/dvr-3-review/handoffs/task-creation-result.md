# Task Creation Result: dvr-3-review

## Task overview

dvr-3-review is the Phase 3 review, closing the content voice-remediation phase across all seven content tasks (31 pages). It depends on dvr-3-1 … dvr-3-7. Its load-bearing verifications are the tree-wide zero-em-dash completeness contract and the meaning-preservation assumption (A1), neither of which a task-level evaluator can certify across the whole phase.

## Template catalogue patterns referenced

Review pipeline (`templates/base/review-pipeline.yaml`). `review/prompt.md` adapts `review/phase-review.md`; `review/human-decision.md` adapts `review/human-decision.md`; `review/review-fix.md` adapts `review/review-fix.md`; `documentation/prompt.md` adapts `documentation/review.md`. The three-section spine and pre-spine headers are preserved verbatim via the "adapts" reference; the phase prompt adds only phase-specific focus areas and a compact two-appendix `## Phase 3-Specific Analyses` block (Content-Remediation Completeness Verdict + AVL Closure Audit), following the phase-review template's reusable two-appendix guidance rather than the heavier four-appendix pattern.

## Validations rationale

Review tasks carry `validations: []` with no automated gate; the review itself is the verification, and it independently re-runs the acceptance-criterion sweep (`rg -c '\x{2014}' docs-site/` across both the content and generated trees) in Appendix A.

## Prompt design choices

The review prompt is deliberately thin on report-shape restatement (the base template owns that) and thick on phase-specific focus: it directs the reviewer to the meaning-preservation read (A1), the heightened truthfulness pin on `reference/` pages, the enumerate-then-reconcile tree-wide completeness sweep, the terminology/heading-policy checks, and an assessment of the `docs-build`-as-Phase-0 evaluator override for possible catalogue codification. It records that `content-phase-review.md` was correctly avoided. The human-decision script keeps three gates and surfaces the two appendices' outcomes. The review-fix prompt honours the human-decision handoff's recorded scope (semantic-drift compensation) and carries the never-edit-a-generated-fragment guard plus the AVL-closure-inline instruction.

## Concerns and risks

- **A1 closure judgment.** This review owns the whole-phase closure of A1/A4/A5; the per-task documentation steps deliberately left them `Pending`. Appendix B must decide the flip, grounded in the tree-wide evidence and the dvr-3-1 first-batch reality-test.
- **Generated-fragment regression vs Phase 3 finding.** If the tree-wide sweep surfaces an em dash in a `_generated` fragment, that is a Phase 2 regression (route as its own task), not a Phase 3 content fix; the review-fix prompt draws this line so a reviewer does not mis-scope a fragment edit into Phase 3.
- **Optional review-fix step.** Skipped on APPROVE/BLOCK per the review pipeline; the documentation step always runs and is the single writer of the review task's status and the phase advance to Phase 4.
