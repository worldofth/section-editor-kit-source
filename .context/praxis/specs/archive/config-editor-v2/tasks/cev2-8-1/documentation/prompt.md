# Documentation: Remove old meta-configs and dead transformer logic

Use this template for the documentation step where no deviation occurred. For tasks where the generator reported a deviation from the planned approach, use `deviation.md` instead.

## Your Task

You are the documentation step in a task pipeline. The generator step has completed and evaluator results are available. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Craft a commit message
4. Write a process reflection
5. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles all commits after the documentation step returns.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory (e.g., `.claude/specs/config-editor-v2`)
- `task_id`: `cev2-8-1`
- `task_title`: Remove old meta-configs and dead transformer logic
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: `[refactors-replace]`
- `diagrams`: `[]` (no diagrams for this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits (e.g., `session-034.md`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.claude/templates/session.md`. Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes.

When the generator's output includes lessons applied, include a `### Lessons Applied` section in the session file. For the `refactors-replace` lesson, record whether it was applied and the generator's description of how it influenced implementation.

Write progress entries as clear flowing prose with complete sentences. Incorporate details naturally into sentences rather than fragmenting them into bullet lists.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cev2-8-1
    task_title: Remove old meta-configs and dead transformer logic
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [refactors-replace]
```

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If status is `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write brief description. If `passed`, clear to empty.
4. **current_phase**: If task's phase (8) is higher than current `current_phase`, update.
5. **next_task**: Compute the next task using priority order: retry candidates (failed, count < 3) → next pending with satisfied dependencies → null.

### Step 4: Craft the Commit Message

Create a commit message following the `[task-id]: type - message` format:

```
[cev2-8-1]: refactor - Remove old meta-config YAMLs and clean up stale references

{Detailed description of what was removed, written as flowing prose.}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Keep the first line under 72 characters.

### Step 5: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/cev2-8-1/handoffs/process-reflection-documentation.md` using the format defined in `handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
