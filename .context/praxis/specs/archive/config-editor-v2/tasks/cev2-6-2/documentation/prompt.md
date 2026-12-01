# Standard Documentation Step Template

Use this template for documentation steps where no deviation occurred. For tasks where the generator reported a deviation from the planned approach, use `deviation.md` instead.

## Your Task

You are the documentation step in a task pipeline. The generator step has completed and evaluator results are available. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Evaluate and update any diagrams associated with the task
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory (e.g., `.claude/specs/config-editor-v2`)
- `task_id`: `cev2-6-2`
- `task_title`: Removable section card list with confirmation
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: The task's prescribed lessons list (empty for this task)
- `diagrams`: Array of diagram paths associated with this task (empty for this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/`.

Use the session template from `.claude/templates/session.md`.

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
    task_id: cev2-6-2
    task_title: Removable section card list with confirmation
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write brief description. If `passed`, clear to empty.
4. **current_phase**: If this task's phase (6) is higher than `current_phase`, update it.
5. **next_task**: Compute using priority order: retry candidates -> next pending with satisfied dependencies -> null.

### Step 4: Evaluate Diagrams (Conditional)

Skip — this task has no diagrams in its array.

### Step 5: Craft the Commit Message

```
[cev2-6-2]: feat - brief summary

Detailed description of what changed and why.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use `feat` as the type.

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/cev2-6-2/handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
