# Task Creation Result — ffr-9-review

## Task overview

ffr-9-review is the single-phase review of Phase 9 (Diagrams, Cross-Spec Reconciliation & Closure) of
`frontend-flow-restructure`. It reviews two standard tasks: ffr-9-1 (rewrote the two Mermaid flow diagrams
to the shipped three-stage / altitude / Astro shape) and ffr-9-2 (reconciled the two governing specs,
authored this spec's Closure Disposition, and repointed the `routes.md` init entry). It is a review-pipeline
task (review → human-decision → review-fix[optional] → documentation) and, on pass, advances
`current_phase` to 999 and sets `next_task` to `ffr-review-full` (the Phase 999 full-spec review).

## Template catalogue patterns referenced

The four prompts adapt the review-pipeline templates: `review/prompt.md` from `templates/review/phase-review.md`;
`review/human-decision.md` from `templates/review/human-decision.md`; `review/review-fix.md` from
`templates/review/review-fix.md`; `documentation/prompt.md` from `templates/documentation/review.md`. The
review prompt preserves phase-review.md's non-negotiable three-section spine verbatim (Section 1 Code
Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and the four
pre-spine headers, and injects the Phase-9-specific focus as a TWO-appendix block after Section 3 (the
smaller cousin of the four-appendix pattern, appropriate when the phase's only phase-specific concerns are
a bounded verification set): Appendix A — Diagram Correctness Re-Audit, Appendix B — Cross-Spec
Reconciliation & Closure Closure. The appendices are layered after Section 3 and before the Recommendation,
never as top-level peers of the spine.

## Validations rationale

`validations: []` (review tasks run no mechanical validations of their own). Phase 9's deliverables are
Markdown (diagrams + spec prose) with no type-check/lint/test/build surface; the review's Validation
Results table reflects that, and the diagram gate is the mermaid-cli parse, which the review re-runs
independently in Appendix A rather than trusting the ffr-9-1 evaluator's recorded pass.

## Prompt design choices

The review prompt is optimised to independently re-verify the two things Phase 9 exists to produce:
render-valid diagrams that read as the shipped shape, and a reconciled/closed spec record. Appendix A
re-runs the mermaid-cli parse on both diagrams, sweeps for surviving retired-model residue, and confirms
the new three-stage/altitude/Astro shape is drawn — explicitly NOT trusting the prior evaluator pass, per
the "re-run, do not trust the evaluator passes" independence discipline. Appendix B verifies ffr-9-2's four
surfaces: the relationship restatement (spec-trajectory-decisions-in-spec-durable-records audit), the
framework-spec prose reconciliation and count parity (cross-source-schema-parity re-grep + underscored
anti-grep + Data Models eight-key-block zero-hunk check), the Closure Disposition's presence and
substantiveness (a summary-only disposition that omits the reopen/reconciliation arc is flagged High), and
the boundary check that the spec is still ACTIVE (the active→completed migration is ffr-final's). The
open-coordination-note sweep is called out as load-bearing this phase because the `[ffr-8-2]` routes.md
note should now be flipped closed. The human-decision prompt keeps the three-gate structure and primes the
lessons/template gates with the two decisions this phase actually surfaces: a possible weight adjustment on
the two prescribed lessons, and the genuine catalogue gap ffr-9-1 exposed (no diagram-authoring generator
template; the mermaid discipline was grafted from `general.md`). The review-fix prompt honours the
human-decision scope, mandates a mermaid re-parse after any diagram fix, holds the parity boundary during
governing-spec fixes, and forbids the active→completed migration.

## Concerns and risks

The chief risk for a review task is spine drift — a phase-specific concern promoted to a top-level peer of
the three sections, which erases the spine and starves the downstream human-decision gates. The prompt
guards this by keeping the two Phase-9 verifications as named appendices after Section 3 and explicitly
telling the reviewer not to reorder or collapse the spine. A second risk is the review trusting the ffr-9-1
evaluator's mermaid pass rather than re-running it; Appendix A mandates the independent re-parse. A third is
an un-dispositioned open coordination note — the sweep is called out as load-bearing so the `[ffr-8-2]`
closure is confirmed and any genuinely-still-deferred note is explicitly re-carried to the full-spec review.
A fourth is a review-fix that edits a diagram without re-parsing, or that performs the active→completed
migration prematurely — both are named prohibitions in the review-fix prompt.
