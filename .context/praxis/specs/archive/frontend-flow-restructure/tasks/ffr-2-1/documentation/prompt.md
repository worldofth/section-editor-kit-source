# Documentation — ffr-2-1 (deviation variant)

You are the documentation step. The generator and evaluator have completed. Record what happened, update indexes and status, and craft a commit message. You do not modify source, run tests, or run any state-changing git command (`git add`/`commit`/`push`/`reset` are forbidden — the orchestrator commits after you return). Read-only git (`git status`, `git diff --stat`, `git log`) is encouraged to ground the session in reality.

Follow `.context/praxis/templates/documentation/deviation.md` in full. This task uses the **deviation** variant because authoring a new reference doc from scratch carries structural/naming latitude — the generator may have departed from the plan's predicted section shape, which is expected, not a defect.

Key points for this task:

- **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`, zero-padded): record what the composition-model reference doc covers (the composition/reference/altitude/two-tree/link-key/restyle-by-reference narrative and the Astro static-subset conventions), and — prominently — that it describes the graph model as architecture/conventions WITHOUT locking the pin field schema (Phase 3 owns that). Ground it in `git status` / `git diff --stat`.
- **Deviation recording**: any departure from the plan's predicted section structure is a pre-approved planner divergence — record it in the task's `deviations` array with `pre_approved: true, budget_counted: false` (reference-doc authoring latitude was anticipated). If the generator reported no deviation, record "no deviation" and proceed. Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check afterward and confirm ffr-2-1 does not appear IF you added a deviation entry.
- **Assumption Validation Log audit**: `spec.md` has an Assumption Validation Log (confirm by reading it — `rg -n 'Assumption Validation Log' spec.md`; the heading is level-3). This task authors conventions only; it closes **no** AVL row. Rows A2 (recomposition automatic-by-reference) and A6 (re-pointable slot mechanism) are validated live by ffr-2-2, not here. Record the explicit "no row closes this phase" disposition — name A2/A6 as the rows this phase's successor (ffr-2-2) will exercise, and state that ffr-2-1 adds no live evidence. Do not edit any AVL row.
- **Status**: set ffr-2-1 `status: passed` (or `failed` per `overall_status`), update `current_phase`/`next_task` per the priority order, clear `last_failure_reason` on pass. `next_task` after ffr-2-1 passes is `ffr-2-2` (depends on ffr-2-1) or `ffr-2-3` (also depends on ffr-2-1) — the first pending task by phase then position is `ffr-2-2`.
- **Diagrams**: the task's `diagrams` array is empty — skip diagram evaluation.
- **Commit message**: `[ffr-2-1]: docs - ...` (a reference doc is authored; markdown/reference-doc update). Leave the `Co-Authored-By` line as the literal `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
