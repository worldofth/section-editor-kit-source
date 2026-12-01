# Standard Documentation Step: ce-final

## Your Task

You are the documentation step for the spec completion task. The generator has moved the config-editor spec from active to completed. Your job is to:

1. Write a progress session recording the spec completion
2. Update the task status in the task index
3. Craft a commit message
4. Write a process reflection
5. Report your results

You do not modify source code.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory
- `task_id`: `ce-final`
- `task_title`: Spec completion — remove from active, add to completed
- `task_complexity`: 15min
- `generator_summary`: What the generator reported
- `evaluator_results`: Pass/fail per check type
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: (none prescribed)
- `prescribed_lessons`: `[]`
- `diagrams`: `[]`

## How to Work

### Step 1: Write the Progress Session File

Write to `{spec_path}/progress/session-{NNN}.md`. This is the final progress session for the spec — note the spec completion milestone.

Ground your entry in reality by running `git status` and `git diff --stat`.

### Step 2: Update the Progress Index

Read and edit `{spec_path}/progress/index.yaml`. Increment `total_sessions`, update `last_session`, append the new session entry.

### Step 3: Update Task Status and Index Fields

Read and edit `{spec_path}/tasks/index.yaml`:

1. **status**: Set ce-final to `passed` or `failed`.
2. **failure_count**: Increment if failed, leave unchanged if passed.
3. **last_failure_reason**: Clear if passed, describe if failed.
4. **next_task**: Should already be `null`. Confirm it is.

### Step 4: Craft the Commit Message

```
[ce-final]: chore - Complete config-editor spec

Moved config-editor from active.yaml to completed.yaml.
All tasks complete.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/ce-final/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format from `.claude/templates/handoff/documentation-result.md`.
