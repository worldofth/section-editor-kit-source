# Standard Documentation Step: ce-5-1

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

- `spec_path`: Absolute path to the spec directory (e.g., `.claude/specs/config-editor`)
- `task_id`: `ce-5-1`
- `task_title`: Implement JSON-YAML transformation with round-trip tests
- `task_complexity`: 4hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: `[acceptance-criteria]`
- `diagrams`: `[]` (no diagrams associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits (e.g., `session-016.md`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.claude/templates/session.md`. Choose the appropriate variant:

- **Standard session**: Normal completion, no deviation
- **Retry session**: This was a retry of a previously failed task (`is_retry` is true)

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes.

When the generator's output includes lessons applied, include a `### Lessons Applied` section in the session file. The prescribed lesson is `acceptance-criteria` — record whether it was applied and how.

Write progress entries as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ce-5-1
    task_title: Implement JSON-YAML transformation with round-trip tests
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [acceptance-criteria]
```

Write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason**: If failed, write a brief description. If passed, clear it.
4. **current_phase**: Update to 5 if currently lower.
5. **next_task**: Compute using priority order: retry candidates → next pending with satisfied dependencies → null.

### Step 4: Craft the Commit Message

Create a commit message following the `[task-id]: type - message` format:

```
[ce-5-1]: feat - brief summary

Detailed description of what changed and why.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Keep the first line under 72 characters.

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/ce-5-1/handoffs/process-reflection-documentation.md` using the format in `handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
