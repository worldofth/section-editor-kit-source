# Human Decision — sba-8-review: Phase 8 (Brand Verification and Write-Back)

This step pauses the pipeline for human review. You (the orchestrator) run this in the MAIN conversation thread — not a subagent — because it requires live dialogue with the human. Read `.context/praxis/templates/review/human-decision.md` for the canonical three-gate structure and response formats; this script scales its wording to Phase 8. Present the findings from the review report (`reviews/phase-8-review.md`) inline; do not make the human open files.

Present the three decisions SEQUENTIALLY and wait for the human's response to all three before routing. Do not pre-apply any fix, however trivial, before the decisions are recorded (standing feedback: pause at the decision gate).

This is the LAST phase review before the full-spec review. Note when presenting: the live agent-browser verification of the visual surfaces was already performed in sba-8-1 (the brand review's screenshot pass and the maker gate), so `sba-review-full` inherits that live verification — the full-spec review's closure-phase live-regression sidebar is resolvable by pointing at Phase 8's completed live pass.

---

## Decision 1: Code Findings

Present the review's findings grouped by severity (Critical / High / Medium / Low), each with its ID, one-line description, and affected files. Name explicitly for this phase: the Appendix A brand-write-back reconciliation verdict (did the applied edits match the maker decision, and do the four verdicts hold on independent re-judgement of the screenshots), the Appendix B maker-gate audit-trail verdict, the Appendix C closure-completeness verdict (zero-grep dry + reconciled, A1–A8 terminal in spec.md, phases-table flipped, acceptance criteria met), and the Appendix D gate-set table.

Options (per the base template):

- **APPROVE** — no issues need fixing now; the phase passes and the spec is closure-ready. Appropriate when no Critical/High findings exist, the gate set is fully green, and the closure claims hold.
- **REQUEST_CHANGES** — findings need fixing; the review-fix step runs next. "Fix all" means EVERY severity including Low. A brand edit that did not match the maker decision, an A-row left at Pending, or a red Appendix D gate is REQUEST_CHANGES/BLOCK territory, never a pass-with-caveats (`test-failures-never-out-of-scope`, weight 5).
- **BLOCK** — critical issues; the most relevant task is marked failed and human intervention is required. An unapproved brand-file edit (a passage changed the maker did not sign off) or a false closure claim (spec.md says closed while a gate is red) is BLOCK-flavoured.

Response: `APPROVE` | `REQUEST_CHANGES [scope]` | `BLOCK [reason]`.

---

## Decision 2: Lessons

Present each lesson recommendation from the review report's Section 2, or state there are none. Expected candidates from the review prompt's leads: the in-task human-gated write-back discipline and the live-render-as-assumption-instrument pattern (both single-instance this phase — likely catalogue-note or below-threshold rather than new lessons).

For each: **Approve** / **Modify (specify)** / **Skip**.

If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present each template catalogue recommendation from Section 3, or state there are none. Context to relay: the `evaluator/agent-browser-visual.md` variant and the mapping-table note were SKIPPED at the Phase 5 gate; the `generator/voice-rewrite.md` note was below threshold at Phase 7 — if the review re-surfaces any, it must present the new-evidence delta, and you should note the prior Skip. The fresh candidate is an `audit-with-human-gated-write-back` pipeline shape (sba-8-1's five-step hybrid) — one instance, below the codification threshold; catalogue-note level at most unless recurrence is argued via the marketing-framework spec.

For each: **Approve** / **Modify (specify)** / **Skip**.

If none: `No template recommendations — proceeding.`

---

## After All Three Decisions

Route per the base template: Decision 1 APPROVE → documentation step (review-fix skipped); REQUEST_CHANGES → review-fix with the recorded scope (pass this handoff to review-fix alongside the review handoff — the scoping is DECIDED, review-fix must not re-ask); BLOCK → documentation step records the blocked state and the most relevant task is marked failed. Approved/modified Decision 2 and 3 items are applied by review-fix (inline, regardless of the code-fix path). Record all three decisions verbatim in this step's handoff (`handoffs/human-decision-result.md`).
