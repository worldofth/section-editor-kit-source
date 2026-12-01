# Task Creation Result — rsh-3-review

## Task overview

- **ID**: rsh-3-review
- **Title**: Phase 3 review — input bounding & resource limits
- **Phase**: 3 (Input bounding & resource limits)
- **What it accomplishes**: The single-phase code review for Phase 3. Verifies the six request-bounds are present AND tested (rsh-3-1's caps/LIMITs + rsh-3-2's pagination), audits the A5-tension three-outcome decision rsh-3-2 made, checks `mysql-temporary-table-reopen` non-regression on new queries, and confirms no read-route/permission regression and no silent React change. Passing advances `current_phase` to 3 and points `next_task` at rsh-4-1.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix [optional] → documentation).
- **Review**: `templates/review/phase-review.md`, **adapted** — the three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is preserved verbatim with the four pre-spine headers and the closing Recommendation. Phase-3 focus areas are layered on; one phase-specific appendix (`## Phase 3-Specific Analyses`) is added after Section 3 per the canonical Phase-4 appendix pattern.
- **Human-decision**: `templates/review/human-decision.md`, adapted — three sequential gates, with the Phase 3-Specific Analyses verdicts surfaced under Decision 1.
- **Review-fix**: `templates/review/review-fix.md`, adapted minimally — the human-decision handoff carries scope; Phase-3 likely fix shapes enumerated.
- **Documentation**: `templates/documentation/review.md` — the review-task context contract (`review_handoff`/`human_decision_handoff`/`review_fix_handoff`/`task_status_intent`); this review passing is the phase boundary.

## Validations rationale

- **`[]`** — a review task produces a markdown report and index updates; it runs no build/test gate itself. The mechanical gates were run by rsh-3-1/rsh-3-2's evaluators; the review confirms `make test` ran both suites and the named tests were discovered (via reading their handoffs), rather than re-running them. Consistent with rsh-1-review/rsh-2-review.

## Prompt design choices

- **Three-section spine preserved verbatim** so the downstream `human-decision.md`'s three gates all have content to populate — the drift the create-next-tasks skill's structural-integrity dimension guards against.
- **One appendix, two tables.** The Input-Bounding Coverage Matrix makes "every request is bounded" auditable row-by-row (bound / mechanism / cap / pinning test / verdict); the A5-Tension Outcome Note makes rsh-3-2's architectural decision auditable (which outcome, grep-backed, dual-recorded, A5 held). Both are layered after Section 3, not promoted to peer top-level sections.
- **A5 is treated as a hard constraint throughout.** The review, human-decision, and review-fix prompts all flag a silent React change as Critical/BLOCK and direct reversion + server-side re-bounding unless Outcome C was escalated with a human decision.
- **Correctness-first framing for the write path.** A pagination scheme that skips or double-applies posts in `apply-all` is called out as a data-integrity Critical, distinct from a cosmetic finding.

## Predecessor deviations

rsh-3-2 is expected to record its outcome decision as `deviations[0]` (`pre_approved: true, budget_counted: false`) — the review verifies the dual-recording rather than treating it as an unexpected deviation. rsh-3-1 is expected to land near-clean (mechanical bounds). Any budget-counted deviation from either task is read from `tasks/index.yaml` `meta.deviation_tracking` and reconciled in the review's Changes Overview.

## Concerns and risks

- **The review's hardest judgement is the A5 outcome audit.** The reviewer must confirm the caller-shape evidence is a real live grep (not a plan-derived assumption) and that the implemented fix matches the recorded outcome — a mismatch between the recorded outcome and the actual code is the subtle failure this review exists to catch.
- **Pagination coverage is easy to under-test.** A happy-path test that processes all posts in one batch does not prove the chunk boundary is correct; the review must confirm a seed-more-than-a-batch test exists and that ordering guarantees exactly-once processing.
- **Phase boundary bookkeeping.** Documentation must advance `current_phase` to 3 and select `rsh-4-1` (no deps) as `next_task` — the review-task documentation is the single writer of that transition.

## Post-review revisions (Phase 3 review, REQUEST_CHANGES — fix all)

- **1.1** — the A5-Tension Outcome Note in `review/prompt.md` gained an acceptance-criteria wording-reconciliation clause: the reviewer must not treat an Outcome-B internal-chunk implementation as a criterion miss on the strength of the spec's literal "paginate" wording; the true criterion is "per-request work is bounded", and only a genuinely unbounded per-request sweep is a finding.
