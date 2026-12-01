# Standard Documentation Step Template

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
- `task_id`: `cev2-1-2`
- `task_title`: Create Selection + Input category field-type YAMLs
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

Determine the next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/`.

Ground your progress entry in reality by running `git status` and `git diff --stat`. Write as clear flowing prose.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit to increment `total_sessions`, update `last_session`, and append a new entry.

Write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update: status, failure_count, last_failure_reason, current_phase, next_task.

### Step 4: Craft the Commit Message

```
[cev2-1-2]: feat - Create Selection and Range category field-type YAMLs

{description}

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/cev2-1-2/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
