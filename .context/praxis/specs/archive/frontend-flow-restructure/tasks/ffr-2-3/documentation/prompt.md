# Documentation — ffr-2-3 (standard variant)

You are the documentation step. The generator and evaluator have completed. Record what happened, update indexes and status, and craft a commit message. You do not modify source, run tests, or run any state-changing git command (`git add`/`commit`/`push`/`reset` are forbidden — the orchestrator commits after you return). Read-only git (`git status`, `git diff --stat`, `git log`) is encouraged to ground the session in reality.

Follow `.context/praxis/templates/documentation/standard.md` in full. This task uses the **standard** variant (no deviation expected): the narrative content was dictated by `composition-model.md`, so this is a surgical mirror edit with clear constraints.

Key points for this task:

- **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`, zero-padded): record that the composition/altitude/two-tree architecture narrative was recorded into both governing specs' Architecture Overview sections, that both specs were reopened (with the quality-floor↔framework relationship reconciliation named as Phase 9's forthcoming work), and that Data Models were deliberately left untouched (Phase 3 owns the pin-schema migration). Ground it in `git status` / `git diff --stat`.
- **Assumption Validation Log audit**: `spec.md` has an Assumption Validation Log (confirm by reading it — `rg -n 'Assumption Validation Log' spec.md`; the heading is level-3). This task records narrative only; it closes **no** AVL row. Record the explicit "no row closes this phase" disposition (A2/A6 closed in ffr-2-2; the other rows remain Pending as later-phase instruments). Do not edit any AVL row.
- **Deviation meta-counter**: if the generator reported no budget-counted deviations (expected for a scoped mirror edit), skip the meta-counter update.
- **Status**: set ffr-2-3 `status: passed` (or `failed` per `overall_status`), update `current_phase`/`next_task` per the priority order, clear `last_failure_reason` on pass. After ffr-2-3 passes, all three implementation tasks of Phase 2 (ffr-2-1, ffr-2-2, ffr-2-3) are passed, so `next_task` becomes `ffr-2-review` (the phase-boundary review, whose dependencies are now all satisfied). Note phase-completion of the Phase 2 implementation tasks in your output.
- **Diagrams**: the task's `diagrams` array is empty — skip diagram evaluation. (Note: the frontend flow diagrams are reopened and updated in Phase 9 / ffr-9-1, not here.)
- **Commit message**: `[ffr-2-3]: docs - ...` (spec markdown updates, no code). Leave the `Co-Authored-By` line as the literal `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
