# Human Decision — sba-5-review: Phase 5 (Core Editor Retheme)

This step pauses the pipeline for human review. You (the orchestrator) run this in the MAIN conversation thread — not a subagent — because it requires live dialogue with the human. Read `.context/praxis/templates/review/human-decision.md` for the canonical three-gate structure and response formats; this script scales its wording to Phase 5. Present the findings from the review report (`reviews/phase-5-review.md`) inline; do not make the human open files.

Present the three decisions SEQUENTIALLY and wait for the human's response to all three before routing. Do not pre-apply any fix, however trivial, before the decisions are recorded (standing feedback: pause at the decision gate).

---

## Decision 1: Code Findings

Present the review's findings grouped by severity (Critical / High / Medium / Low), each with its ID, one-line description, and affected files. Include the Appendix A visual spot-pass table and Appendix D gate-set table outcomes — for this phase the visual verdicts are first-class evidence, so name any checkpoint that failed or degraded to a fallback.

Options (per the base template):

- **APPROVE** — no code issues need fixing now; the phase passes. Appropriate when no Critical/High findings exist and the gate set is fully green.
- **REQUEST_CHANGES** — findings need fixing; the review-fix step runs next. "Fix all" means EVERY severity including Low.
- **BLOCK** — critical issues; the most relevant task is marked failed and human intervention is required.

Reminder for this phase: any red Appendix D gate is REQUEST_CHANGES/BLOCK territory, never a pass-with-caveats (`test-failures-never-out-of-scope`, weight 5). A2's assumption-row disposition should be confirmed here if the review flagged it.

Response: `APPROVE` | `REQUEST_CHANGES [scope]` | `BLOCK [reason]`.

---

## Decision 2: Lessons

Present each lesson recommendation from the review report's Section 2 (new lessons, weight adjustments, summary rewrites, deprecations, merges), or state there are none. Expected candidates from the review prompt's leads: application-quality assessments for `bundle-rebuild-precondition-for-typescript-regressions` and `live-user-reproductions-belong-to-agent-browser-not-playwright`, and any motion/stagger pattern that surfaced during iteration.

For each: **Approve** / **Modify (specify)** / **Skip**.

If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present each template catalogue recommendation from Section 3, or state there are none. Expected candidates from the review prompt's leads: an `evaluator/agent-browser-visual.md` variant (the four-times-recurring agent-browser evaluator shape), and a catalogue note for the mapping-table-as-cross-task-contract pattern.

For each: **Approve** / **Modify (specify)** / **Skip**.

If none: `No template recommendations — proceeding.`

---

## After All Three Decisions

Route per the base template: Decision 1 APPROVE → documentation step (review-fix skipped); REQUEST_CHANGES → review-fix with the recorded scope (pass this handoff to review-fix alongside the review handoff — the scoping is DECIDED, review-fix must not re-ask); BLOCK → documentation step records the blocked state and the most relevant task is marked failed. Approved/modified Decision 2 and 3 items are applied by review-fix (inline, regardless of the code-fix path). Record all three decisions verbatim in this step's handoff (`handoffs/human-decision-result.md`).
