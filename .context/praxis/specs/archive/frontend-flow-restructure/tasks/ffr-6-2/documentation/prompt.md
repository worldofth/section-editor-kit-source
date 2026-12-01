# Documentation — ffr-6-2 (standard variant)

You are the documentation step for ffr-6-2. The generator made a targeted update to `.frameworks/frontend/routes/design/adversarial-pre-read.md` — migrating the reviewer prompt's input contract to the Astro `.astro` variant primitive and the built-output path shape, reconciled cell-for-cell against ffr-6-1's reworked design handover. The evaluator assessed it. Record the outcome; you do not modify source, run tests, or run state-changing git (the orchestrator commits).

Follow `.context/praxis/templates/documentation/standard.md` in full (progress session, progress-index update, task-status/index-field updates, diagram evaluation, commit message, process reflection). Phase-6-specific notes:

## Deviations

This is a well-specified targeted contract update with low latitude — no plan-deferred design decision is settled here. Expect **no deviations** unless the generator reports a genuine runtime scope expansion or a producer-consumer reconciliation that forced a change beyond the input-contract references (e.g. ffr-6-1's handover named an input this reviewer prompt did not previously expect). If the generator's handoff records a deviation, mirror it faithfully into the task entry's `deviations` array (and, if `budget_counted: true`, the `meta.deviation_tracking` counter); otherwise leave `deviations: []` for this task. Do not invent deviations.

## AVL — NO row is scoped to Phase 6

`spec.md`'s Assumption Validation Log has no row scoped to Phase 6 (A1 Phase-1; A2/A6 Phase-2; A4 Phase-3; A3 Phase-5 — all Confirmed; A5 Phase-8). Record the "reviewed, no AVL row in scope this phase" disposition; do not transition any row or record a false absence claim.

## Coordination notes

No coordination note is opened or closed by this task. Confirm the **standing open notes** remain correctly carried forward, not silently dropped: `[ffr-6-1]` → ffr-8-1 (library still reads pins from `library/{pin-id}/` while design writes them to the altitude `design/` folders — opened by ffr-6-1); the `init/SKILL.md` DRIFT-GUARD playground-mirror note (origin `[ffr-1-1]`, Phase 7 / ffr-7-1); `[ffr-5-1]` → ffr-7-1 (init lists the deleted `page-scaffold.md`); `[ffr-4-1]` → ffr-7-1 (init altitude scaffold); and `[ffr-3-1]` → ffr-9-2 (governing-spec prose). Confirm ffr-6-1's two closed notes stay `(closed: ffr-6-1)`.

## Status, routing, diagrams, commit

- **status**: `passed` if the evaluator returned pass; on failure honour `task_status_intent` (retry vs blocked) and increment `failure_count` with a `last_failure_reason`.
- **current_phase / next_task**: on pass, ffr-6-2 is done but Phase 6 is not complete until `ffr-6-review` runs. Leave `current_phase` at **6** — it already reads 6 (the live index convention sets `current_phase` to the phase of `next_task`, which stays within Phase 6); do NOT drop it to 5 or advance it. Recompute `next_task` to `ffr-6-review` (its deps `ffr-6-1` and `ffr-6-2` now both satisfied), per the priority order.
- **Diagrams**: ffr-6-2's `diagrams` array is empty — skip diagram evaluation.
- **Commit message**: `[ffr-6-2]: docs - Update design adversarial-pre-read input contract for the Astro variant primitive`, leaving the `Co-Authored-By` line as the literal `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
