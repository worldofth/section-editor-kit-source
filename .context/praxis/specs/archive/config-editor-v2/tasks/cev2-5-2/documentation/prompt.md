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
- `task_id`: `cev2-5-2`
- `task_title`: Update ConfigTransformer round-trip tests
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported
- `evaluator_results`: Pass/fail per check type
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: Which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[acceptance-criteria]`
- `diagrams`: `[]`

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: Write to the spec's `progress/` directory. Never write to `/tmp/`.

Ground in reality by running `git status` and `git diff --stat`.

Include a `### Lessons Applied` section if the generator reported applied lessons.

Write as clear flowing prose.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit to increment `total_sessions`, update `last_session`, and append a new session entry.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update `status`, `failure_count`, `last_failure_reason`, `current_phase`, and `next_task`.

### Step 4: Craft the Commit Message

Format: `[cev2-5-2]: feat - brief summary`

```
[cev2-5-2]: feat - brief summary

Detailed description.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/cev2-5-2/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
