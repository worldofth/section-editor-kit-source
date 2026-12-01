# Documentation Prompt: e2e-3-2 — Fixture tree

You are the documentation step for task `e2e-3-2` of the `automated-e2e-tests` spec. The generator has produced the fixture tree (5 files) and the evaluator has assessed it. Your job is to record the outcome and prepare a clean handoff.

This adapts `templates/documentation/standard.md`. Read that template before writing — it owns the universal flow (progress session, status update, diagram evaluation, commit message, process reflection).

## Task Identity (inject into context)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-3-2`
- `task_title`: "Fixture tree (.wce.yml + starter sections + post-types + generic _test-data-dump.blade.php partial)"
- `task_complexity`: 1hr
- `prescribed_lessons`: `[data-layer-context-flow]`
- `diagrams`: `[]`

## Step 1: Write the Progress Session File

Determine the next session number from `progress/index.yaml` (`last_session + 1`, zero-padded — e.g., `session-008.md`). Write to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md`.

The session content should include:
- Task summary (one paragraph)
- What was created (the 5 new files, their handles/slugs/paths)
- Verification outcomes (mechanical checks, schema lint outputs, structural checks, qualitative findings)
- Lessons applied (`data-layer-context-flow` plus any guidance-driven additions the generator reported)
- Carry-forward considerations for sibling tasks (especially e2e-3-3 — note that the fixture tree exists, the partial path is canonical at `views/blocks/_test-data-dump.blade.php`, and the post-type binds both starter handles)

Update `progress/index.yaml` to register the new session entry.

## Step 2: Update Task Status and Index Fields

Open `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` and update the `e2e-3-2` entry:
- Set `status: passed` (or `failed` per `overall_status`)
- Update `failure_count` if any iteration failed
- If the generator reported applying lessons not already in the entry's `lessons` array, append them
- If the generator reported deviations, copy them into the entry's `deviations` array using the schema documented in the index header (`pre_approved`, `budget_counted` fields)

Update `next_task` at the top to `e2e-3-3` (priority logic surfaces the next pending task by phase order).

Do NOT advance `current_phase` past `3` — Phase 3 is active, the review task at the same phase has not yet completed.

## Step 3: Diagram Evaluation

`diagrams` is empty for this task — skip diagram evaluation.

## Step 3a: Assumption Validation Log Audit (conditional)

The spec has an Assumption Validation Log. This task does not produce direct evidence for any A-row by itself (the fixture tree is structural; A4 is verified by e2e-3-1 + e2e-3-3, A6/A7/A10 are kitchen-sink-runtime concerns deferred to Phase 7). Walk the log briefly and update only if this task's evidence directly supports a status change.

If the schema-validation step (Phase 2 of the evaluator) confirms the lint-config schema accepts the new fixtures shapes cleanly, that is supporting evidence for "the production schema is reusable for test fixtures" — no A-row currently captures this assumption explicitly, so no update is needed.

## Step 3b: Deviation Meta-Counter Update (conditional)

If the generator reported any `budget_counted: true` deviations, increment `meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries (NOT by 1) and append `e2e-3-2` to `tasks_with_deviations` if not already present.

## Step 4: Craft the Commit Message

The commit type is `feat` — the fixture tree is documented public test infrastructure. Match the existing commit style:

```
[ce]: feat - Seed test fixtures for E2E suite (e2e-3-2)

Adds tests/e2e/fixtures/ with .wce.yml mirroring production shape,
two starter section YAMLs (kitchen-sink-free, kitchen-sink-premium),
the wce_e2e_test post-type YAML binding both handles, and the generic
_test-data-dump.blade.php partial that Phase 7 templates @include for
assertion-friendly output.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Match the format and length of recent commits in `git log --oneline -10`.

## Step 5: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Step 6: Report Results

Write the documentation handoff to `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:
- Session number written
- Task status, lessons array, deviations array as updated
- Commit message proposed
- Any A-row updates (likely none for this task)
- Any deviation-counter increments
- Any Medium/Low findings carried forward (especially if Q1 schema parity raised any structural divergence concerns for Phase 6/7 to resolve)

## Git Discipline

Do NOT run `git add`, `git commit`, or `git push`. The orchestrator owns all git operations.
