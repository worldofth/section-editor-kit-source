# Standard Documentation Step Template

Use this template for documentation steps where no deviation occurred. For tasks where the generator reported a deviation from the planned approach, use `deviation.md` instead.

## Your Task

You are the documentation step in a task pipeline. The generator step has completed and evaluator results are available. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Craft a commit message
4. Write a process reflection
5. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory (`.claude/specs/config-editor-v2`)
- `task_id`: `cev2-1-1`
- `task_title`: Create common fields template and Text category field-type YAMLs
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: The task's prescribed lessons list (empty for this task)
- `diagrams`: Empty array (no diagrams for this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits (e.g., `session-001.md`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/`.

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes.

Write progress entries as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cev2-1-1
    task_title: Create common fields template and Text category field-type YAMLs
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason**: If failed, write reason. If passed, clear it.
4. **current_phase**: If this task's phase (1) is higher than existing `current_phase`, update it.
5. **next_task**: Compute the next task using priority order:
   - Retry candidates (failed, count < 3)
   - Next pending task with satisfied dependencies
   - `null` if no tasks remain

### Step 4: Craft the Commit Message

```
[cev2-1-1]: feat - Create Text category field-type YAMLs and common fields pattern

{description of what changed}

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Keep the first line under 72 characters.

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/cev2-1-1/handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
