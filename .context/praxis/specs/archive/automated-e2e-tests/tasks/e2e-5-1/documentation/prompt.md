# Documentation Prompt: e2e-5-1

You are the documentation agent for `e2e-5-1`. The generator and evaluator have completed. Your job is to record the session, update task status + index fields, write the commit message, and produce the documentation handoff.

This adapts `.context/praxis/templates/documentation/standard.md`. Read that template before writing — it owns the universal documentation flow (progress session, status update, top-level field updates, diagram evaluation, commit message, process reflection). The notes below inject this task's specifics.

## Task Identity (inject into context)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-5-1`
- `task_title`: "Implement triage-summariser.ts pwtrace wrapper + Vitest tests + commit a known-failing trace fixture"
- `task_complexity`: 3hr
- `prescribed_lessons`: `[acceptance-criteria]`
- `diagrams`: `[]`

## Step 1: Write the Progress Session

Read `progress/index.yaml` to find `last_session`; write `progress/session-{NNN}.md` (zero-padded, `last_session + 1`). Record:

- What was implemented (the wrapper, the Vitest test, the committed failing-trace fixture; cite file paths and approximate line counts).
- Any deviations from plan (note Vitest exclude tweaks if they happened; redaction-safety adjustments to the fixture-recording approach if they happened).
- Lessons applied: how `acceptance-criteria` shaped the Vitest test's measurement of the 5-second budget and the seven-section enumeration.
- Validation outcomes from the evaluator handoff: type-check / lint / test / build verbatim.

## Step 2: Update the Progress Index

Increment `total_sessions`, update `last_session`, append the new entry per the template.

## Step 3: Update Task Status and Index Fields

### e2e-5-1 entry

- `status`: `passed` if `overall_status` is passed; `failed` otherwise.
- `failure_count`: increment if failed.
- `last_failure_reason`: brief description if failed; clear if passed.
- Append any `lessons_applied` from the generator handoff to the entry's `lessons` array (only if not already present — `acceptance-criteria` should already be there).
- Copy any `deviations` from the generator handoff into the entry's `deviations` array.

### Top-level fields

- `current_phase`: advance from 4 to 5 (this is the first task in Phase 5; e2e-4-review closed Phase 4 already).
- `next_task`: on `passed`, set to `e2e-5-2`. e2e-5-2 depends on `[e2e-4-1, e2e-5-1]`; e2e-4-1 is passed; if e2e-5-1 just passed, e2e-5-2 is the next pending task whose deps are satisfied.
  - On `failed` with `failure_count < 3`, leave `next_task` as `e2e-5-1` (retry candidate per priority logic).
  - On `failed` with `failure_count >= 3`, set `next_task` to the next pending task whose deps are satisfied (most likely none in Phase 5, since e2e-5-2 depends on e2e-5-1 — `next_task: null` is acceptable in that pathological case, signalling human intervention).

## Step 3a: Assumption Validation Log Audit

Walk the spec's Assumption Validation Log (in `spec.md`) as a checklist. The relevant rows are:

- **A2** — "`pwtrace` produces a trace summary sufficient for the fix-agent without custom heuristics" (currently Pending). This task's evidence is partial: the wrapper successfully composes the seven-section report from a real trace.zip, which is necessary but not sufficient. Sufficiency is the question of whether the seven sections give a fix-agent enough signal to triage — that is exercised in Phase 6 (first real spot-check failure consumed by an agent) and Phase 7 (deliberate-regression sanity test). DO NOT mark A2 Confirmed yet. Note in the documentation handoff under "Assumption Log audit" that this task produces the wrapper that A2 evaluates, but A2's confirmation lives downstream.
- All other A-rows are either already Confirmed (A1, A3, A4, A5) or are scoped to later phases (A6, A7, A8, A9, A10) and have no evidence in this task.

If you change any A-row, perform the Edit on `spec.md` and document the change in the handoff. If no change, document the no-op briefly.

## Step 3b: Deviation Meta-Counter Update

Skip if this task's `deviations` array contains no `budget_counted: true` entries. The task's planned scope (TS module + test + binary fixture) is concrete; runtime-discovered deviations are unlikely. If the generator did surface one (e.g., the Vitest exclude required restructuring), increment `meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries (NOT by 1) and append `e2e-5-1` to `meta.deviation_tracking.tasks_with_deviations`. Pre-approved planner divergences (with `pre_approved: true`) and orchestrator-level out-of-scope deviations (with `budget_counted: false`) do NOT increment the counter.

## Step 4: Diagram Evaluation

`diagrams` is empty for this task. Skip diagram evaluation.

## Step 5: Craft the Commit Message

Match recent commit-message format from `git log --oneline -10`. The first-line tag is `[e2e-5-1]`. Type is `feat` (the task adds a new test infrastructure module — public test surface, not a bug fix).

Example:

```
[e2e-5-1]: feat - Add triage-summariser pwtrace wrapper + Vitest test + failing-trace fixture

The wrapper composes the seven-section JSON report from a Playwright
trace.zip by shelling to pwtrace via execFile (no shell). The Vitest
test verifies the contract shape against a deterministic
sample-failure.zip fixture and asserts the 5-second wall-clock
acceptance budget. Future schema drift surfaces as a failing assertion
before reaching the runtime path.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in Co-Authored-By. Keep the first line under 72 characters.

## Step 6: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns from the indexes / spec.md edits, not on the code itself.

## Step 7: Output

Return the documentation result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Include the session number written, the task status, the top-level field changes (`current_phase`, `next_task`), the proposed commit message, and any A-row updates.

## Git Discipline

Do NOT run `git add`, `git commit`, or `git push`. The orchestrator owns all git operations.
