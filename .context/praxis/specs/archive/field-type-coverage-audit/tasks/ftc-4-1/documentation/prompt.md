# Documentation — ftc-4-1: AdminPages capture-and-surface for field-type YAML load errors

You are the documentation step in the ftc-4-1 task pipeline. The generator and evaluator have completed. Your job:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Craft a commit message
4. Write a process reflection
5. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. This is a hard constraint, not a guideline. The orchestrator (the `/work-next` route) owns the commit step; running git here corrupts the audit trail.

The commit you "would" make goes back to the orchestrator as the `commit_message` field of your documentation-result handoff. The orchestrator runs `git add -A && git commit -m <your-message>` after you return.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show` (without state-modifying flags).

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit/`
- `task_id`: `ftc-4-1`
- `task_title`: "AdminPages capture-and-surface for field-type YAML load errors"
- `task_complexity`: `3hr`
- `generator_summary`: the generator handoff content
- `evaluator_results`: pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[wp-cross-plugin-hook-contract, discovery-first-scope-expansion-vs-phase-boundary-deferral]`
- `diagrams`: `[]` (empty — no diagrams associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to:

```
.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits. CRITICAL: write to the spec's `progress/` directory, never to `/tmp/`.

Use the session template from `.context/praxis/templates/session.md`. Choose:

- **Standard session** if the task passed cleanly (no retry).
- **Retry session** if `is_retry` is true.

Ground the progress entry in reality by running `git status` and `git diff --stat` to see actual file changes. The generator's report says what it intended; the filesystem says what happened. Note any divergence.

When the generator's output includes lessons applied, include a `### Lessons Applied` section recording, for each prescribed lesson (`wp-cross-plugin-hook-contract`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`), whether it was applied and how. If the generator's handoff says a lesson was not relevant, copy that explanation verbatim — do NOT silently omit a prescribed lesson.

Write progress entries as flowing prose with complete sentences. Use markdown for inline code references, code blocks, simple headings. Incorporate details naturally rather than fragmenting into bullet lists.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`, then Edit it:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-4-1
    task_title: "AdminPages capture-and-surface for field-type YAML load errors"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Two-step order: Write the `.md` file first, then Edit the index. Index must never reference a non-existent file.

`lessons_applied`: include lesson IDs the generator reported as genuinely applied. Use `[]` if none were applied (rare for this task — both prescribed lessons should apply).

Choose `type`: `standard` for normal completions, `retry` if `is_retry`.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

**Task-level fields** (find the entry with `id: ftc-4-1`):

1. **status**: `passed` or `failed` based on `overall_status`. Honour `task_status_intent` if the orchestrator passed one.
2. **failure_count**: if status is `failed`, increment by 1. If `passed`, leave unchanged (do not reset — history retained for diagnostics).
3. **last_failure_reason**: if `failed`, write a brief description (e.g., "PHPUnit AdminPagesFieldTypeLoaderTest::test_loadFieldTypes_captures_collision failed: ..."). If `passed`, clear to empty.

**Top-level index fields** (root of the index, not inside any task entry):

4. **current_phase**: if `ftc-4-1`'s phase (4) is higher than the current `current_phase` (3), update to 4. Otherwise leave unchanged.
5. **next_task**: recompute using priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position. After ftc-4-1 passes, this should be `ftc-4-review`.
   - **If no tasks remain**: set `next_task` to `null`.

After updating all fields, check if all tasks in Phase 4 are now `passed` (status: passed) or `superseded`. If so, note phase completion in your output (the next task — `ftc-4-review` — will then be the phase review).

### Step 3a: Assumption Validation Log Audit (Conditional)

The spec at `.context/praxis/specs/field-type-coverage-audit/spec.md` has an Assumption Validation Log. Walk it row by row:

- **A3**: "Existing field-type loader collision warning is `error_log` only" — Pending. Phase 4's evaluator should have read the loader's collision-warning path to verify what channel it uses. If the evidence in the generator handoff (or the evaluator's qualitative review) clarifies the channel, update A3:
  - `Current Status`: `Confirmed` if the warning is indeed `error_log` only, or `Refined` if the actual channel differs.
  - `Validated When`: `Phase 4 (ftc-4-1)`.
  - `Validation Method`: cite the file:line of the warning emission (e.g., "Read of `AdminPages.php` `loadFieldTypes()` confirmed the warning is emitted via `error_log()` at line N").
  - `Outcome`: one-sentence confirmation incorporating concrete evidence.

If the evidence does NOT clarify A3, note in the documentation result handoff under "Assumption Log audit notes" why the row was left as-is.

For the other rows (A1, A2, A4, A5, A6, A7): out-of-scope for ftc-4-1. Note this in the assumption-log-audit-notes block of the handoff.

### Step 3b: Deviation Meta-Counter Update (Conditional)

`tasks/index.yaml` has `meta.deviation_tracking`. If the generator's `deviations` array (or the entry the documentation step writes for this task) contains entries with `budget_counted: true`:

1. Count those entries. Call it `n`.
2. Increment `meta.deviation_tracking.current_count` by `n`.
3. Append `ftc-4-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

Pre-approved planner divergences (`pre_approved: true, budget_counted: false`) and orchestrator-level out-of-task-scope deviations do NOT increment the meta-counter.

If the generator applied the In-Scope Override clause for a latent-bug fix, those entries are `pre_approved: true, budget_counted: false` — they DO get recorded in the task's `deviations` array (so the audit trail captures them) but they do NOT increment the meta-counter.

### Step 4: Evaluate Diagrams (Conditional)

The task's `diagrams` array is empty (`[]`). Skip this step.

### Step 5: Craft the Commit Message

You do NOT run `git commit`. You craft the message string and return it in the handoff's `commit_message` field. The orchestrator executes the commit after you return.

Format: `[task-id]: type - brief summary`. For ftc-4-1, type is `feat` (new user-visible capability: developers now see admin notices when YAMLs fail to load, vs. silent skip before).

```
[ftc-4-1]: feat - Surface field-type YAML load errors as admin notices

Replace silent-skip in AdminPages::scanFieldTypesDirectory() with capture-and-surface:
parse failures and JSON-schema-validation failures are captured per-file with a typed
error envelope, and rendered as screen-gated admin notices on the three config-editor
admin pages (wce-config, wce-config-content-types, wce-config-edit). Preserves the
existing handle-collision warning path and additionally surfaces the collision via the
new error stream. Adds opis/json-schema:^2.4 as a composer dep and a new PHPUnit
AdminPagesFieldTypeLoaderTest covering parse / non-array / schema-validation /
collision / malformed-premium-skip / clean-load cases.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — do NOT fill in your own model identity. The orchestrator's commit step substitutes the committing model's name at commit time.

Keep the first line under 72 characters. If the task failed, replace `feat` with the failure context (e.g., `[ftc-4-1]: feat - <description> (failed)`) and note the failure reason in the body.

### Step 6: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-4-1/handoffs/process-reflection-documentation.md` using the format from `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files hard to locate, repeated search attempts. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return results using the documentation result handoff format from `.context/praxis/templates/handoff/documentation-result.md`.
