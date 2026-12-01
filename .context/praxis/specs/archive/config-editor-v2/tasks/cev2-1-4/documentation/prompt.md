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
- `task_id`: `cev2-1-4`
- `task_title`: Create Layout + Compound + WordPress category field-type YAMLs
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported
- `evaluator_results`: Pass/fail per check type
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: Which prescribed lessons the generator reported applying
- `prescribed_lessons`: Empty for this task
- `diagrams`: Empty array

## How to Work

### Step 1: Write the Progress Session File

Determine next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded). CRITICAL: Write to the spec's `progress/` directory, never `/tmp/`.

Ground in reality via `git status` and `git diff --stat`. Write as flowing prose.

### Step 2: Update the Progress Index

Read then Edit `{spec_path}/progress/index.yaml`. Write `.md` file first, then Edit index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update: status, failure_count, last_failure_reason, current_phase, next_task.

### Step 4: Craft the Commit Message

```
[cev2-1-4]: feat - Create Layout, Compound, and WordPress field-type YAMLs

{description}

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/cev2-1-4/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
