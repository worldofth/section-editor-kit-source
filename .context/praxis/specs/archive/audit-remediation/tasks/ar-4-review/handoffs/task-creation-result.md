# Task Creation Result — ar-4-review

## Task overview

`ar-4-review` ("Phase 4 review — dead-artefact removal") is the review task for Phase 4 of the
`audit-remediation` spec. It reviews the single implementation task `ar-4-1` (remove the project-authored
Popover trio, the three-layer `themeStylesheetUrl` artefact, and the over-scoped `WCE_QUERY_NAMESPACE`,
and correct the stale `AssetLoader` CSS-enqueue comment). It uses the review pipeline shape: a `review`
step (opus) produces a structured report, a `human-decision` step (main-thread, no model) gates the
outcome across three sequential decision gates, a conditional `review-fix` step (opus) remediates on
REQUEST_CHANGES, and a `documentation` step (haiku) records the outcome and closes the phase.

## Template catalogue patterns referenced

The four prompts adapt their review-pipeline templates with minimal departure. `review/prompt.md` adapts
`templates/review/phase-review.md` for a single-task phase: the three-section spine (Section 1 Code
Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and the four
pre-spine headers are preserved verbatim, and the Phase 4-specific removal verifications are layered as a
`## Phase 4-Specific Analyses` appendix after Section 3 — never as flat peers of the spine — following the
structural-integrity discipline (the downstream human-decision step's three gates depend on the three
sections surviving). The appendix carries five removal-specific verdicts: per-artefact removal across every
layer (with the three `themeStylesheetUrl` layers checked independently), the residual-reference zero-hit
sweep per identifier, the "what stays" boundary audit (the over-deletion guard), the `refactors-replace`
clean-cut verdict, and the `AssetLoader` comment-correction accuracy.

`review/human-decision.md` adapts `templates/review/human-decision.md` with the three decision gates
intact and the appendix verdicts surfaced inline under Decision 1 as context for the code-findings vote.
`review/review-fix.md` adapts `templates/review/review-fix.md` with the human-decision-handoff-first
scoping directive (compensating for the known semantic drift between the review-fix template and the
pipeline's separate human-decision step) and a list of the likely Phase 4 fix shapes (a missed removal
layer, a surviving residual reference, an over-deleted base Popover component, a broken queryKey, an
accidentally-removed AssetLoader parity branch, a comment still citing wpi-4-2). `documentation/prompt.md`
adapts `templates/documentation/review.md` (the review-pipeline documentation variant, whose context
contract expects the review/human-decision/review-fix handoffs rather than a generator/evaluator pair).

## Validations rationale

The `validations` array is empty (`[]`) — correct for a review task. The review step runs the validation
commands itself as part of producing the Validation Results table (and the review-fix step re-runs them
after any remediation), but the review task's own deliverable is a markdown report plus index updates,
which has no automated test coverage of its own. This matches every other `-review` task in the spec
(`ar-1-review`, `ar-2-review`, `ar-3-review`).

## Prompt design choices

The review prompt is optimised for a removal phase, where the dominant risk is **over-deletion** of a
neighbour that resembles the removed code (refactor.md's central failure mode) rather than under-removal.
The Phase 4-specific focus therefore front-loads the what-stays boundary audit and requires the reviewer
to independently re-run the per-identifier residual sweep (not take the evaluator's matrix on trust),
because the three-layer / cross-language `themeStylesheetUrl` removal is the most exposed to a missed
layer. The AVL handling mirrors `ar-3-review`: no row is in scope for Phase 4 (A1/A2 → Phase 5, A3 →
Phase 2, A4 scheduling), and the prompt states explicitly that an unadvanced row is NOT a finding — the
inverse of `ar-2-review`, where a stale A3 row would have been a Medium finding.

The human-decision and review-fix prompts keep the phase's bounded surface in view: review-fix defaults to
the inline path (five files, no architectural change) and only escalates to task-creation if the approved
scope unexpectedly balloons. The documentation prompt records the next-task transition explicitly
(`ar-5-1`, the first Phase 5 task, has no dependencies) so the orchestrator's `next_task` recomputation is
unambiguous at phase close.

## Concerns and risks

The review task itself carries little risk — its inputs are well-defined and the phase under review is a
bounded removal. The main thing to watch is that the reviewer actually re-runs the residual sweeps rather
than rubber-stamping the evaluator's Removal Verification matrix; the prompt directs the independent re-run
explicitly. A secondary consideration is that Phase 4 is expected to land clean (the deviation budget names
Phase 3 and Phase 5, not Phase 4), so the most likely outcome is an APPROVE with no review-fix wave — in
which case the documentation step records the clean pass and advances `next_task` to `ar-5-1`. If
review-fix does run, the likely fix shapes are all inline-remediable (a missed layer, a residual reference,
an over-deletion, a broken queryKey, or a comment inaccuracy), so an inline review-fix path is the expected
remediation shape.
