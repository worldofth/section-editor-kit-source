# Documentation Prompt: e2e-3-1 — Test-only mu-plugin

You are the documentation step for task `e2e-3-1` of the `automated-e2e-tests` spec. The generator has produced the test-only mu-plugin and the evaluator has assessed it. Your job is to record the outcome and prepare a clean handoff.

This adapts `templates/documentation/standard.md`. Read that template before writing — it owns the universal flow (progress session, status update, diagram evaluation, commit message, process reflection). The notes below inject this task's specifics.

## Task Identity (inject into context)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-3-1`
- `task_title`: "Test-only mu-plugin (env-gated WCE_E2E_FIXTURES, register wce_e2e_test post type, override theme_directory filter, addLocation on FileViewFinder)"
- `task_complexity`: 2hr
- `prescribed_lessons`: `[fixture-isolation-for-round-trip-tests]`
- `diagrams`: `[]`

## Step 1: Write the Progress Session File

Determine the next session number from `progress/index.yaml` (`last_session + 1`, zero-padded to 3 digits — e.g., `session-007.md`). Write to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md`. Never write to `/tmp/` or any other location.

The session content should include:
- Task summary (one paragraph)
- What was implemented (the new file path, key behaviours: env-gate, post type, filter, addLocation hook)
- Verification outcomes (which mechanical/structural/browser/qualitative checks passed; any baseline:true classifications carried forward)
- Lessons applied (prescribed plus any guidance-driven additions the generator reported)
- Carry-forward considerations for sibling tasks (e.g., if Q2 path-computation flagged a copy-mount mismatch for e2e-3-3, name it explicitly so e2e-3-3's authoring picks it up)

Update `progress/index.yaml` to register the new session entry.

## Step 2: Update Task Status and Index Fields

Open `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` and update the `e2e-3-1` entry:
- Set `status: passed` (or `failed` if `overall_status` is `failed` — but on `failed` the orchestrator typically retries before reaching documentation)
- Update `failure_count` if any iteration failed
- If the generator reported applying lessons not already in the entry's `lessons` array, append them
- If the generator reported deviations, copy them into the entry's `deviations` array using the schema:
  ```yaml
  deviations:
    - description: "..."
      pre_approved: false   # or true if this was a planner-approved divergence
      budget_counted: true  # increments meta.deviation_tracking.current_count
  ```

Update `next_task` at the top of the file to the next pending task (likely `e2e-3-2`, since priority logic surfaces the next pending task by phase order with dependencies satisfied).

Do NOT advance `current_phase` past `3` — phase 3 is the active phase; the review task `e2e-3-review` runs at phase 3 too, and only after Phase 3 closes does `current_phase` advance.

## Step 3: Diagram Evaluation

`diagrams` is empty for this task — skip diagram evaluation. The Phase 4 task (`e2e-4-1`) carries `[architecture/validation-flow.md]` and will trigger this step there.

## Step 3a: Assumption Validation Log Audit (conditional)

The spec has an Assumption Validation Log. Walk it as a checklist:

- **A4** ("test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert in production environments") — this task produces direct evidence. If the evaluator's Phase 3 browser smoke (step 3, the without-env-var WP-CLI eval) printed `INERT`, update A4 to **Confirmed** with `Validated When: Phase 3 (e2e-3-1)`, a `Validation Method:` describing the smoke-test approach, and an `Outcome:` summarising the result. If the smoke check was `skipped-environmental`, leave A4 as **Pending** and note in the documentation handoff that A4 awaits the e2e-3-3 globalSetup smoke run.
- All other rows: walk briefly. Update only when this task's evidence directly supports a status change. Otherwise leave as-is.

If you change any A-row, perform the Edit on `spec.md` (Current Status, Validated When, Validation Method, Outcome columns) and note the change in the documentation handoff.

## Step 3b: Deviation Meta-Counter Update (conditional)

If the generator reported any `budget_counted: true` deviations, increment `meta.deviation_tracking.current_count` in `tasks/index.yaml` by the count of `budget_counted: true` entries (NOT by 1 — the meta-counter tracks individual budget-counted deviations, not tasks-with-deviations). Append `e2e-3-1` to `tasks_with_deviations` if not already present.

If `pre_approved: true` deviations exist, those go into the entry's `deviations` array but do NOT increment `current_count` per the convention note in the index header.

## Step 4: Craft the Commit Message

The commit type is `feat` — the test-only mu-plugin is documented public test infrastructure (announced in spec + plan + lesson chain), not a code-internal refactor. Follow the project's existing format:

```
[ce]: feat - Add test-only mu-plugin for fixture isolation (e2e-3-1)

<one-paragraph summary of what was added: env-gated mu-plugin at
tests/e2e/mu-plugin/wce-e2e-fixtures.php that overrides the
wpce/theme_directory filter, registers the wce_e2e_test post type,
and injects Blade view paths via Acorn FileViewFinder addLocation
on wp_loaded. Inert in any environment without WCE_E2E_FIXTURES=1.>

Co-Authored-By: <model name> <noreply@anthropic.com>
```

The first-line tag follows the project's recent commits — `[ce]` for praxis/code-editor work. Match the length and style of recent commits in `git log --oneline -10`.

## Step 5: Write Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Note any prompt friction, unclear sections, or template gaps you noticed.

## Step 6: Report Results

Write the documentation handoff to `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:
- Session number written
- Task status and lessons array as updated
- Commit message proposed
- Any A-row updates made to the spec
- Any deviation-counter increments
- Any Medium/Low findings carried forward from the evaluator that warrant attention in subsequent tasks (especially e2e-3-3 if the Q2 path-computation finding fired)

## Git Discipline

Do NOT run `git add`, `git commit`, or `git push`. The orchestrator owns all git operations. Your output is the progress session, the index updates, and the documentation handoff.
