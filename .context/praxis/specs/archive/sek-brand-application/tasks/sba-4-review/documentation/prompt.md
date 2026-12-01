# Documentation Prompt — sba-4-review: Phase 4 (Token Pipeline)

You are the documentation step closing out the Phase 4 review. Read `.context/praxis/templates/documentation/review.md` now and follow it as your base procedure — this prompt layers the phase-specific bookkeeping below on top. Your inputs are the review handoff, the human-decision handoff, and (if REQUEST_CHANGES ran) the review-fix handoff, plus the orchestrator's `task_status_intent`.

Spec path: `.context/praxis/specs/sek-brand-application`. Task: `sba-4-review`, phase 4, review_type `phase-review`.

## Phase-Specific Adaptations

1. **Phase-boundary bookkeeping (the load-bearing edit).** On a passing outcome, this close-out crosses the phase boundary: set top-level `current_phase` to `5` and compute `next_task` per the template's priority rules — with sba-4-1 and sba-4-review both passed, the first pending task with satisfied dependencies is `sba-5-1` (its dependencies are `sba-3-1` and `sba-4-1`, both passed). This mirrors the sba-3-review precedent exactly. On a failed/blocked outcome, leave `current_phase` at 4 and route `next_task` per the retry rules instead.

2. **The gate table is the phase-exit record.** Reproduce the review report's Appendix D (Phase-Exit Gate Set) table into the session prose — including the note that `check:tokens` joins the gate set from this phase onward. This is the auditable record that Phase 4 exited green on the full set; later phases' reviews cite it.

3. **Maker sign-off in the session narrative.** The session must record the disposition of the maker sign-off surface: the sign-off recorded during sba-4-1, plus — if review-fix changed any token values — the RE-presentation of the new value diff and its outcome. If a value-changing fix landed and the re-presentation has not happened, say so explicitly and flag it as an open gate; do not narrate it as closed.

4. **Section 2/3 outcomes.** Record the human's Decision 2 and Decision 3 verdicts concretely: in particular whether the `schema-generation-invariant` weight 2→3 promotion was approved (and applied to `lessons/index.yaml` + the detail file by review-fix), and whether the commands.json `check-tokens` key landed. These are the phase's expected metadata outcomes; their absence from the decisions record is worth one explanatory sentence, not silence.

5. **Diagrams.** No diagram is associated with this phase (the token pipeline is new tooling outside the diagrammed architecture); skip the diagram step with a one-line note UNLESS the review-fix touched architectural code, in which case follow the template's assessment procedure.

6. **Commit message.** Follow the template's review-close format: `[sba-4-review]: chore - Mark Phase 4 review passed, record session-NNN` (or the failed/blocked variants), body noting the verdict, decisions, remediation scope, and the phase advance to 5.

Everything else — session file before index edit, status/failure_count/last_failure_reason ownership, lessons appended to the task entry, process reflection to `handoffs/process-reflection-documentation.md`, output per `.context/praxis/templates/handoff/documentation-result.md` — follows the base template unchanged.
