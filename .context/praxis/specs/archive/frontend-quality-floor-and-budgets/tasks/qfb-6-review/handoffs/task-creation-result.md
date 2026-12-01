# Task Creation Result — qfb-6-review

## Task overview

- **ID**: qfb-6-review
- **Title**: Phase 6 review
- **Phase**: 6 (Frontend→brand feedback loop)
- **What it accomplishes**: Reviews the single Phase 6 implementation task (qfb-6-1, the formal frontend→brand feedback-loop mechanism) against the spec's requirements and Acceptance criteria, and — because Phase 6 carries an explicit review trigger — discharges the spec's "Before Phase 6 — reconfirm the frontend→brand authority boundary" trigger. It is the last phase-review before the phase-999 full-spec review. Review pipeline shape: review (opus) → human-decision (main-thread) → review-fix (opus, conditional) → documentation (haiku).

## Template catalogue patterns referenced

- **review/prompt.md**: adapts `templates/review/phase-review.md` for a single-phase review. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim per the base template's non-negotiable Output Format; the Phase-6-specific focus areas (authority boundary, contract-as-pivot, subject-scoped proposal home, deferred-anchor reconciliation, additive-edit byte-stability, template/SKILL reciprocal-drift, green-gate, portability) are layered onto Section 1's dimensions, never as peer top-level sections.
- **Two gated appendices** (mirrors qfb-4-review's two-appendix pattern, NOT qfb-5-review's single appendix): `Appendix A — Behavioural-Evidence Reconciliation` (discipline-gated: qfb-6-1 is a behavioural-validation task, so `conversational-skill-validation-discipline` Layer 3 requires the reviewer reconciliation appendix) and `Appendix B — Frontend→Brand Authority-Boundary Reconfirmation` (review-trigger-gated: the spec names "Before Phase 6 — reconfirm the frontend→brand authority boundary" as an explicit Review Trigger, and Appendix B is where the phase-6 review discharges it). Both sit after Section 3 and before the Recommendation.
- **review/human-decision.md**: adapts `templates/review/human-decision.md`, keeping the three-gate structure (code findings / lessons / template catalogue). Both appendix verdicts surface alongside Decision 1 (as qfb-4-review did with its two appendices).
- **review/review-fix.md**: adapts `templates/review/review-fix.md`, scope-pre-decided (the human-decision handoff is passed at dispatch, honouring the known review-fix/human-decision drift). The propose-never-author authority boundary and the reconcile-don't-delete discipline are foregrounded so remediation cannot drift into letting the route author brand or leaving an internal contradiction.
- **documentation/prompt.md**: adapts `templates/documentation/review.md` (review pipeline shape, not standard/deviation). Advances the phase boundary and, because Phase 6 is the last implementation phase, sets `next_task` to `qfb-review-full`.

## Validations rationale

`[]` — a review task runs no build/test gates of its own; its "validation" is the green-gate audit the review prompt performs (running the spec's `type-check`/`lint`/`test` and recording them in `## Validation Results` per `test-failures-never-out-of-scope`). This matches every prior review task in the spec (qfb-1-review … qfb-5-review).

## Prompt design choices

- **Two appendices, not one, is the deliberate departure from qfb-5-review.** Phase 5 was "not a designated review trigger" and carried exactly one discipline-gated appendix (behavioural evidence). Phase 6 IS a designated review trigger, so it carries the behavioural-evidence appendix (qfb-6-1 is still a behavioural-validation task) AND a second review-trigger-gated appendix that reconfirms the authority boundary — the two-appendix shape qfb-4-review used for its behavioural + reality-test pair. Appendix B is bound to this phase's deliverable (proposes-not-authors, contract-as-pivot-and-generated-only, sibling-tree read-only), not pattern-matched from a predecessor's wording.
- The review prompt instructs the reviewer to confirm the Phase-6 focus areas independently (re-run the greps, re-read the deliverables) rather than trusting the evaluator's recorded passes — the base template's re-verification discipline.
- The AVL binding is explicit that Phase 6 materially advances none of A1–A6 and that several rows (A1–A3, A5, A6's full close) are expected to remain `Pending` at spec close because this spec authors infrastructure exercised by downstream design sessions, not a live fan-out — flagged as an inherited-open for qfb-review-full rather than a Phase 6 defect, so the full-spec review does not read the open rows as a Phase 6 miss.

## Concerns and risks

- **Appendix B must reconfirm, not merely restate.** The review-trigger appendix has to independently reconfirm the boundary against the delivered work and against the earlier phases it must stay consistent with (the design-contract's generated-only freshness discipline from Phase 1; the sibling-tree read-only stance from the frontend-framework spec). Mitigation: Appendix B's four sub-points (B.1–B.4) name each reconfirmation target explicitly and require a verdict.
- **Over-claim risk on the AVL.** Because Phase 6 is where the spec expected "full grading" language for A6, a reviewer could pressure the documentation into flipping a row. Mitigation: the review prompt and the human-decision Decision-1 framing both state that none of A1–A6 close on this task's evidence and that the open rows are inherited by qfb-review-full.
- **Last phase-review before closure.** The documentation binding correctly advances `next_task` to `qfb-review-full` and confirms all six phase reviews are `passed`; a miss here would strand the closure phase. Mitigation: the documentation prompt names the exact next_task and the phase-completion confirmation.
