# Documentation Prompt — sba-4-1: Token Pipeline

You are the documentation step for sba-4-1. Read `.context/praxis/templates/documentation/deviation.md` now and follow it as your base procedure — this prompt layers the task-specific adaptations below on top of it. (The deviation variant is chosen because the generator holds documented latitude — freshness-test mechanism details, CSS flattening rule, pairing classifications — and the pipeline's write-back outcome is learned at runtime; if the generator handoff reports zero deviations, follow the template's standard-session shape and record the deviations arrays as unchanged.)

Spec path: `.context/praxis/specs/sek-brand-application`. Task: `sba-4-1`, phase 4.

## Task-Specific Adaptations

1. **Maker sign-off is part of the record.** This task carries `requires_human_review: true`: the orchestrator pauses after the pipeline passes and presents the generator handoff's value-diff table, recovered-coordinates table, and contrast-gate summary to the maker before Phase 5 may consume the tokens. Your progress session prose MUST record that this pause occurred and what the maker decided (approved as-is / approved with notes / changes requested), citing the handoff tables as the sign-off surface. If the orchestrator context shows the pause has not yet happened, say so explicitly in the session and in your result — do not imply sign-off that has not occurred.

2. **Step 3a (Assumption Validation Log audit) has a named target: A8.** Spec.md's assumption log row A8 ("Regenerated CAM16 values shift only slightly; semantic pairings keep AA") is scoped to exactly this task's evidence: the value-diff magnitude (from the generator's table) and the contrast-gate result (all pairings green, plus the evaluator's synthetic-violation proof that the gate fires). Walk the whole log as the template directs, but A8 must receive an explicit disposition — typically Confirmed (small shifts, AA held), or Refined/Challenged if any value moved substantially or any pairing needed tone movement. Cite concrete evidence (number of changed hexes, largest shift, gate output) in the Validation Method and Outcome columns. Note that Phase 8's live render later reads the temperature coordinate (A6) — do not close A6 here.

3. **Step 5 (diagrams) is skipped**: this task's `diagrams` array is empty, and the token pipeline introduces no architecture the existing diagrams describe. State the skip in one line.

4. **Phase-boundary bookkeeping.** After setting this task's status, compute `next_task` per the template's priority rules — on a pass this resolves to `sba-4-review` (its only dependency is sba-4-1). `current_phase` stays 4. Note in your output that sba-4-1 is the phase's only implementation task, so a pass means the phase's implementation surface is complete pending review.

5. **Commit message.** Follow the `[sba-4-1]: type - message` format; type is `feat` (the pipeline is new capability). Name the write-back explicitly in the body (the brand tokens.json now carries CAM16-certain values with a provenance note) and note the maker sign-off status. Keep the Co-Authored-By placeholder literal, as the template directs.

## Boundaries

Everything the template's boundary section says holds: no source modifications, no tests, no git commands — the orchestrator commits. Write the session file BEFORE editing the progress index (two-step order). Output per `.context/praxis/templates/handoff/documentation-result.md`, then write the process reflection to `handoffs/process-reflection-documentation.md`.
