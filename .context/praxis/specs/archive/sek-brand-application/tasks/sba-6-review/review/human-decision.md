# Human Decision — sba-6-review: Phase 6 (Admin Islands and PHP Admin)

This step pauses the pipeline for human review. You (the orchestrator) run this in the MAIN conversation thread — not a subagent — because it requires live dialogue with the human. Read `.context/praxis/templates/review/human-decision.md` for the canonical three-gate structure and response formats; this script scales its wording to Phase 6. Present the findings from the review report (`reviews/phase-6-review.md`) inline; do not make the human open files.

Present the three decisions SEQUENTIALLY and wait for the human's response to all three before routing. Do not pre-apply any fix, however trivial, before the decisions are recorded (standing feedback: pause at the decision gate).

---

## Decision 1: Code Findings

Present the review's findings grouped by severity (Critical / High / Medium / Low), each with its ID, one-line description, and affected files. Include the Appendix A visual spot-pass table and Appendix D gate-set table outcomes — for this phase the boundary verdicts are first-class evidence, so name explicitly: the NEGATIVE font check result (both sites), the stray-box verdict, the editor-regression checkpoint, and any checkpoint that degraded to a documented fallback.

Options (per the base template):

- **APPROVE** — no code issues need fixing now; the phase passes. Appropriate when no Critical/High findings exist and the gate set is fully green.
- **REQUEST_CHANGES** — findings need fixing; the review-fix step runs next. "Fix all" means EVERY severity including Low.
- **BLOCK** — critical issues; the most relevant task is marked failed and human intervention is required. Note: if the review found A4's tokenisation-legibility premise genuinely infeasible, that is the spec's named re-open trigger — BLOCK and route through the assumption, not through a workaround fix.

Reminder for this phase: any red Appendix D gate is REQUEST_CHANGES/BLOCK territory, never a pass-with-caveats (`test-failures-never-out-of-scope`, weight 5). The A4 and A3 assumption-row dispositions should be confirmed here if the review flagged either as under- or over-claimed.

Response: `APPROVE` | `REQUEST_CHANGES [scope]` | `BLOCK [reason]`.

---

## Decision 2: Lessons

Present each lesson recommendation from the review report's Section 2 (new lessons, weight adjustments, summary rewrites, deprecations, merges), or state there are none. Expected candidates from the review prompt's leads: a sharpening of `bundle-rebuild-precondition-for-typescript-regressions` with the island-chunk discriminator, an application-quality assessment of `portal-container-radix` under the scope-migration angle, and the negative-enqueue-assertion pattern if the evidence supports it.

For each: **Approve** / **Modify (specify)** / **Skip**.

If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present each template catalogue recommendation from Section 3, or state there are none. Context you should relay: the `evaluator/agent-browser-visual.md` variant and the mapping-table catalogue note were presented and SKIPPED at the Phase 5 gate — if the review re-surfaces either, it must present the new-evidence delta, and you should note the prior Skip when presenting. A fresh candidate at note level: the retheme-of-existing-islands selection guidance for `generator/react-island-on-php.md`.

For each: **Approve** / **Modify (specify)** / **Skip**.

If none: `No template recommendations — proceeding.`

---

## After All Three Decisions

Route per the base template: Decision 1 APPROVE → documentation step (review-fix skipped); REQUEST_CHANGES → review-fix with the recorded scope (pass this handoff to review-fix alongside the review handoff — the scoping is DECIDED, review-fix must not re-ask); BLOCK → documentation step records the blocked state and the most relevant task is marked failed. Approved/modified Decision 2 and 3 items are applied by review-fix (inline, regardless of the code-fix path). Record all three decisions verbatim in this step's handoff (`handoffs/human-decision-result.md`).
