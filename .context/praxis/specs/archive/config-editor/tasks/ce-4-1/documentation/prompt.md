# Standard Documentation Step: ce-4-1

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

- `spec_path`: Absolute path to the spec directory
- `task_id`: `ce-4-1`
- `task_title`: Author content-type meta-config with dynamic section population
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported
- `evaluator_results`: Pass/fail per check type
- `overall_status`: `passed` or `failed`
- `last_session`: Current last session number from the progress index
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: Which prescribed lessons the generator reported applying
- `prescribed_lessons`: The task's prescribed lessons list (empty for this task)
- `diagrams`: Array of diagram paths (empty for this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/`.

Ground your progress entry in reality by running `git status` and `git diff --stat` to see actual file changes. Write progress entries as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to increment `total_sessions`, update `last_session`, and append the new session entry.

Write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update these fields:

1. **status**: Set to `passed` or `failed` based on `overall_status`
2. **failure_count**: Increment by 1 if failed, leave unchanged if passed
3. **last_failure_reason**: Set if failed, clear if passed
4. **current_phase**: Update if this task's phase is higher than current
5. **next_task**: Compute the next task using priority order: retry candidates (failed, count < 3) then next pending with satisfied dependencies, or null if none remain

### Step 4: Craft the Commit Message

```
[ce-4-1]: type - brief summary

Description of what changed and why.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/ce-4-1/handoffs/process-reflection-documentation.md` using the format in `handoff/process-reflection.md`.

## Output Format

Return results using the documentation result handoff format from `.claude/templates/handoff/documentation-result.md`.
