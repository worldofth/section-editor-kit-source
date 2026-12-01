# Human Decision — sba-7-review: Phase 7 (Voice Pass)

This step pauses the pipeline for human review. You (the orchestrator) run this in the MAIN conversation thread — not a subagent — because it requires live dialogue with the human. Read `.context/praxis/templates/review/human-decision.md` for the canonical three-gate structure and response formats; this script scales its wording to Phase 7. Present the findings from the review report (`reviews/phase-7-review.md`) inline; do not make the human open files.

Present the three decisions SEQUENTIALLY and wait for the human's response to all three before routing. Do not pre-apply any fix, however trivial, before the decisions are recorded (standing feedback: pause at the decision gate).

---

## Decision 1: Code Findings

Present the review's findings grouped by severity (Critical / High / Medium / Low), each with its ID, one-line description, and affected files. Include the Appendix A voice spot-read outcome and the Appendix D gate-set table — for this phase the qualitative verdicts are first-class evidence, so name explicitly: the independent voice-read verdict per sampled surface, the truthfulness-check trace result, the wire-contract containment verdict, and the FULL Playwright outcome (the phase's exit proof — the tasks only ran scoped dispatches).

Because this phase's gate was qualitative, some findings may be register judgements rather than mechanical defects — present those with the review's rule citation (which ddp/voice.yaml rule the copy violates) so you are deciding on evidence, not taste. The maker sees the full copy diff again at Phase 8 regardless; a borderline register finding can legitimately be deferred there — say so explicitly if you choose that.

Options (per the base template):

- **APPROVE** — no code issues need fixing now; the phase passes. Appropriate when no Critical/High findings exist and the gate set is fully green.
- **REQUEST_CHANGES** — findings need fixing; the review-fix step runs next. "Fix all" means EVERY severity including Low.
- **BLOCK** — critical issues; the most relevant task is marked failed and human intervention is required. A changed wire contract (REST route, scope discriminator, query param) discovered by Appendix C is BLOCK-flavoured: it is a functional regression, not a copy nit.

Reminder for this phase: any red Appendix D gate is REQUEST_CHANGES/BLOCK territory, never a pass-with-caveats (`test-failures-never-out-of-scope`, weight 5).

Response: `APPROVE` | `REQUEST_CHANGES [scope]` | `BLOCK [reason]`.

---

## Decision 2: Lessons

Present each lesson recommendation from the review report's Section 2 (new lessons, weight adjustments, summary rewrites, deprecations, merges), or state there are none. Expected candidates from the review prompt's leads: the wire-contract exemption discipline (possibly as a refinement of an existing rename/sweep lesson rather than a new one), the glyph-vs-prose punctuation discriminator (likely below lesson threshold), and an application-quality assessment of `sweep-table-in-handoff`.

For each: **Approve** / **Modify (specify)** / **Skip**.

If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present each template catalogue recommendation from Section 3, or state there are none. Context you should relay: the `evaluator/agent-browser-visual.md` variant and the mapping-table catalogue note were presented and SKIPPED at the Phase 5 gate (Phase 6 did not re-surface them) — if the review re-surfaces either, it must present the new-evidence delta, and you should note the prior Skip when presenting. The fresh candidate is a `generator/voice-rewrite.md` copywriting pattern — one instance this phase, below the codification threshold; the review may propose it at catalogue-note level or argue recurrence via the upcoming marketing-framework spec.

For each: **Approve** / **Modify (specify)** / **Skip**.

If none: `No template recommendations — proceeding.`

---

## After All Three Decisions

Route per the base template: Decision 1 APPROVE → documentation step (review-fix skipped); REQUEST_CHANGES → review-fix with the recorded scope (pass this handoff to review-fix alongside the review handoff — the scoping is DECIDED, review-fix must not re-ask); BLOCK → documentation step records the blocked state and the most relevant task is marked failed. Approved/modified Decision 2 and 3 items are applied by review-fix (inline, regardless of the code-fix path). Record all three decisions verbatim in this step's handoff (`handoffs/human-decision-result.md`).
