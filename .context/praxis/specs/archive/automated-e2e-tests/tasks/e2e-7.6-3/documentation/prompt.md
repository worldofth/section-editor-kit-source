# Documentation Prompt — e2e-7.6-3

Use the standard documentation flow at `.context/praxis/templates/documentation/standard.md`.

## Task-specific framing

This task ran the third pa-8.5-2 deliberate-regression audit attempt using the now-corrected procedure (with bundle-rebuild step from e2e-7.6-1) against Chain 4.4 (from e2e-7.6-2). The audit's verdict (CAUGHT or MISSED) determines whether spec.md A10 advances from Invalidated to Confirmed.

Files modified: the audit deliverable (`tests/e2e/shared/regression-test-evidence-rerun-2.md`, new file) and the spec.md A10 row. The surgical Edit + restore should be byte-identical (no net change to `src/lib/sectionsDataLayer.ts`).

## Working directory

`/data/projects/wp-component-editor/`

## Read first

1. `handoffs/generator-result-{N}.md` (latest iteration)
2. `handoffs/evaluator-result-{N}.md` (latest iteration)
3. `tests/e2e/shared/regression-test-evidence-rerun-2.md` — the audit deliverable
4. `.context/praxis/specs/automated-e2e-tests/spec.md` — verify A10 update
5. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`
6. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-3/generator/audit-procedure-and-success-criterion.md` — for cross-referencing what the task scoped vs delivered

## Standard documentation responsibilities

Per the standard template, you must:

1. Write the progress session file at `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md` (NNN = pre-assigned session number). The session narrative should:
   - State the audit verdict (CAUGHT or MISSED)
   - If CAUGHT: note A10 advanced to Confirmed; note which chain(s) caught (Chain 4.4 expected; collateral chains noted if present); note that the spec's central thesis (the kitchen-sink catches PHP-WP-React-PHP cycle regressions within one run) is now empirically validated
   - If MISSED: note A10 remains Invalidated; note the new finding wording per the briefing; note Phase 8 architectural review recommendation; flag this as a turning point in the spec's testing strategy
   - Capture which Predecessor tasks enabled this audit (e2e-7.6-1 procedure; e2e-7.6-2 Chain 4.4)
   - Capture any deviations the generator surfaced (quote verbatim)
   - Capture lessons applied (prescribed: `acceptance-criteria`, `fixture-isolation-for-round-trip-tests`, `browser-crash-fallback-via-analysis`)
2. Update `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`:
   - Mark `e2e-7.6-3` `status: passed` (per `task_status_intent` from orchestrator). The TASK passes regardless of audit verdict — the procedure was followed; the verdict is the deliverable's content.
   - Set `failure_count` per orchestrator's intent
   - Append any deviations the generator surfaced
   - If any deviation has `budget_counted: true`, increment `meta.deviation_tracking.current_count` and add `e2e-7.6-3` to `meta.deviation_tracking.tasks_with_deviations`
   - Update top-level `next_task` to `e2e-7.6-review`
3. Update `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`:
   - Increment `total_sessions` and `last_session`
   - Append a session entry with `task_id: e2e-7.6-3`, `status: passed`, `type: standard` (or `retry`/`deviation` as applicable)
4. Craft a commit message and include it in your handoff. Format:
   ```
   [e2e-7.6-3]: chore - Re-run pa-8.5-2 audit (third attempt) [CAUGHT|MISSED]; A10 [Confirmed|Invalidated]

   <one or two paragraphs describing the audit outcome, the surgical Edit + bundle
   rebuild + restore lifecycle, the verdict's discriminating evidence, and the
   spec.md A10 update>

   Co-Authored-By: <model name> <noreply@anthropic.com>
   ```
   The orchestrator runs the actual `git commit`.
5. Write your handoff to `handoffs/documentation-result-1.md` following `.context/praxis/templates/handoff/documentation-result.md`.
6. Write a process reflection to `handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## Diagrams

This task's `diagrams` array in `tasks/index.yaml` is empty. No diagram updates needed.

## What you do NOT do

- You do NOT run `git add` or `git commit`. The orchestrator handles those after your handoff.
- You do NOT modify the audit deliverable or spec.md (you only document the work).
- You do NOT modify source code, fixtures, templates, or Chain 4.4.
- You do NOT change the `next_task` to a Phase 8 task — Phase 7.6 is not yet complete (e2e-7.6-review still pending).
