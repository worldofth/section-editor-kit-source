# Human Decision — cg-1-review: Phase 1 (Enablement)

This step pauses the pipeline for human review. It **adapts** `.context/praxis/templates/review/human-decision.md` — follow that template's three-gate structure (Decision 1: Code Findings; Decision 2: Lessons; Decision 3: Template Catalogue) verbatim, presenting the Phase 1 review report's findings at each gate and recording the human's verdicts. The only addition is the Phase-1 A1 sidebar below, which must be resolved as part of Decision 1.

The orchestrator runs this step in the main conversation thread (not a subagent), reading the review report from the review step's handoff, presenting each decision gate in order, and writing the human's responses to the human-decision handoff. Do not compress the three decisions into one prompt — walk them sequentially.

---

## Phase-1 Sidebar: A1 Inert-Default Reality-Test (resolve as part of Decision 1)

This sidebar is the Phase-1 analogue of the base template's Closure-Phase live-regression sidebar, and it applies to THIS review because Phase 1's acceptance rests on assumption A1 (the co-authoring/pause flag is inert by default) and because the A1 behavioural proof was deliberately carved out of cg-1-2's subagent pipeline to run here, main-thread, with the human present (per lesson `conversational-skill-validation-discipline` and the spec's "After Phase 1" review trigger).

The review report's Appendix A carries the A1 reality-test analysis and cg-1-2's handoff hands forward a concrete procedure. Before issuing the Decision 1 verdict, the human resolves the A1 reality-test by choosing one of:

- **(a) Confirm via the authored-control-flow analysis** — accept Appendix A's walk of the edited work-next control flow against the two cases (an unflagged standard pipeline takes the autonomous dispatch path unchanged with no pause; a flagged step pauses main-thread, loops on the human's decisions, and resumes). Record "A1 Confirmed — inert-default verified by control-flow analysis; unflagged pipelines unchanged" in the Decision 1 rationale, and ensure the `spec.md` AVL row A1 is advanced to Confirmed.
- **(b) Run a live end-to-end exercise now** — drive an actual unflagged pipeline through work-next to confirm no pause, and (optionally) exercise a flagged co-authoring step to confirm the pause/loop/resume, recording the outcome inline in the Decision 1 rationale before advancing A1.
- **(c) BLOCK/REQUEST_CHANGES on the reality-test** — if the analysis or the live exercise shows an unflagged step's behaviour changed, or the pause-loop is not correctly authored, withhold APPROVE and route the defect to review-fix (inert-by-default breakage is Critical — the whole spec builds on A1).

Do not APPROVE Phase 1 with the A1 reality-test unresolved — the deferral would propagate uncorrected into every downstream phase that builds on the flag. State the chosen resolution explicitly in the Decision 1 response.

---

Proceed with Decision 1 (Code Findings, including the A1 sidebar resolution), then Decision 2 (Lessons), then Decision 3 (Template Catalogue), per the base template's gate structure and response formats. After all three decisions, the orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix then documentation; APPROVE → documentation.
