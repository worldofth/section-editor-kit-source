# Documentation — ifm-7.7-3: InactiveFieldsPanel accordion border-b-0 regression

You are the documentation step in the task pipeline. The generator has completed and evaluator results are available. Your job is to record what happened, update task status, and craft a commit message.

You do NOT modify source code. You do NOT run tests. You do NOT run git state-changing commands. Read-only git commands (`git status`, `git diff`, `git log`) are encouraged.

## Context

Spec path: `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/`
Task ID: `ifm-7.7-3`
Task title: `InactiveFieldsPanel accordion border-b-0 regression — restore and sweep multi-instance surfaces`

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number from the progress index. Write to:

```
/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/progress/session-{NNN}.md
```

Use `.context/praxis/templates/session.md`. Standard variant unless `is_retry` is true.

Ground the entry in reality via `git status` and `git diff --stat`. Capture in the prose:

- The triage outcome (Locus A / B / C / no-op)
- A short paraphrase of the diagnostic finding (the line at HEAD of InactiveFieldsPanel.tsx; the line at HEAD of accordion.tsx)
- The fix shape applied (or the documented no-op)
- Multi-instance verification confirmation

No prescribed lessons for this task. Include a `### Lessons Applied` section with `lessons_applied: []` (empty array) or omit if the session template allows it.

### Step 2: Update the Progress Index

Edit `progress/index.yaml`:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry with `task_id: ifm-7.7-3`, `type: standard | retry`, `lessons_applied: []`

### Step 3: Update Task Status and Index Fields

Edit `tasks/index.yaml`:

1. **status**: `passed` or `failed` based on `overall_status`
2. **failure_count**: increment on `failed`; leave unchanged on `passed`
3. **last_failure_reason**: brief description if failed; empty on passed
4. **current_phase**: update to 7.7 if higher than current
5. **next_task**: apply the priority algorithm — likely `ifm-7.7-review` if ifm-7.7-3 is the last Phase 7.7 implementation task to pass

Phase 7.7 completion triggers `ifm-7.7-review` once all three implementation tasks pass.

### Step 3a: Assumption Validation Log Audit

This task does not affect any assumptions in `spec.md`'s log. Note the no-op decision in the documentation handoff under "Assumption Log audit".

### Step 3b: Deviation Meta-Counter Update

If the generator's `deviations` array contains entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` and append `ifm-7.7-3` to `tasks_with_deviations`. Expected: zero deviations for this small cosmetic fix.

### Step 4: Evaluate Diagrams

The task's `diagrams` array in `tasks/index.yaml` is empty for ifm-7.7-3. Skip.

### Step 5: Craft the Commit Message

Commit type:

- **`fix`** — if Locus A or B or C identified a regression and was repaired
- **`chore`** — if the no-op outcome applied (no source change; documentation update only)

```
[ifm-7.7-3]: fix - <summary under 72 chars>

<Body: name the triage outcome (Locus A / B / C / no-op).
Describe the fix shape if applied (or the documented no-op).
Reference the multi-instance coverage (component-level test
covers both top-level and per-section surfaces).>

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder.

### Step 6: Write Process Reflection

Write to `handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Write to `handoffs/documentation-result-{iteration}.md`.
