# Documentation — ffr-7-review

You are the documentation step for the Phase 7 review task. Follow
`.context/praxis/templates/documentation/review.md` for the full flow (read prior
handoffs, write the review progress session, update the review task's status and top-level
index fields, evaluate diagrams, craft the commit message, process reflection, output).
The notes below are the Phase-7 specifics.

Spec path: `.context/praxis/specs/frontend-flow-restructure`. Task: ffr-7-review, phase 7,
`review_type: phase-review`, `phase_number: 7`. You do not modify source, run tests,
revisit findings, or run git commands.

## Inputs

- `review_handoff`: `handoffs/review-result.md` (the Phase 7 review report + Appendix A).
- `human_decision_handoff`: `handoffs/human-decision-result.md` (the three-gate verdicts).
- `review_fix_handoff`: `handoffs/review-fix-result.md` if review-fix ran (absent on
  APPROVE/BLOCK).
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation;
  `failed` for BLOCK or unresolved findings.

## Session content specifics

Capture in the review session: the review verdict and finding counts by severity; the
Appendix A mirror-parity verdicts (whether the inline mirrors matched the real sources and
the drift-guards were reciprocal both ways); the disposition of the two coordination-note
closures ffr-7-1 made (record that this review VERIFIED them, and if the review re-carried
or corrected any note, note that); the human's three-gate decisions; and, if review-fix
ran, what it changed grouped by area (SKILL prose, mirror re-syncs, comment/drift-guard
touches, lesson/template edits) with the wave commit hash.

## Coordination notes

The two notes ffr-7-1 closed (`[ffr-1-2]` and `[ffr-7-1]` in
`scripts/generate-playground-nav.mjs`) should already read `(closed: ffr-7-1 …)` from the
implementation task. This review VERIFIES the closures — do not re-open them. If the review
found a closure was mis-tagged or paraphrased and review-fix corrected it, record that
correction. Run the open-note sweep (`rg -n 'COORDINATION-NOTE \(open\)'` across the spec's
progress + tasks); confirm none of the phase's notes were left open. If any legitimately
remains deferred to a later phase, re-carry it explicitly per the Carry-Forward Integrity
Check.

## Assumption Validation Log (Step 3a)

Read `spec.md` and confirm the `Assumption Validation Log`. No AVL row is scoped to Phase 7
(A1–A6 closed in earlier phases). Record the explicit "no row closes this phase"
disposition — which rows were reviewed and why Phase 7's init rework adds no assumption
evidence. Do not record a false absence claim.

## Bookkeeping

- **status**: set from `task_status_intent` (passed for APPROVE / successful remediation).
- **current_phase**: advance to 8 — Phase 7 is complete once this review passes, and the
  next pending task (`ffr-8-1`) is in Phase 8. (Phase boundaries advance `current_phase`
  here.)
- **next_task**: recompute per the priority order — after ffr-7-review passes, the first
  pending task whose dependencies are all passed is `ffr-8-1` (depends on ffr-3-review +
  ffr-6-review, both passed).
- **diagrams**: none associated with this review task; skip diagram evaluation unless
  review-fix touched architectural code (it should not have — Phase 7 is markdown/comment-
  only).
- **type** for the progress index entry: `review` for a clean APPROVE, `review-fix` if
  review-fix ran.
- **Commit message**: `[ffr-7-review]: chore - Mark Phase 7 review passed, record
  session-NNN` (or `passed (clean)` for a no-fix APPROVE; `failed (blocked)` for BLOCK).
  Use your actual model name in the Co-Authored-By line.

Write the process reflection to `handoffs/process-reflection-documentation.md` and return
the documentation-result handoff per
`.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is
recommended.
