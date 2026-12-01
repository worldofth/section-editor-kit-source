# Documentation: AdminPages class with menu registration and data tables

Use this template for the documentation step. If the generator reported a deviation from the planned approach, switch to the deviation format from `.claude/templates/documentation/deviation.md`.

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

- `spec_path`: Absolute path to the spec directory (`.claude/specs/config-editor`)
- `task_id`: `ce-1-2`
- `task_title`: Create AdminPages class with menu registration and data tables
- `task_complexity`: 4hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: `[fix-all-errors]`
- `diagrams`: `[]`

## How to Work

Follow the standard documentation template at `.claude/templates/documentation/standard.md` for all steps. Key specifics for this task:

### Step 1: Progress Session

Write the session `.md` file to `{spec_path}/progress/session-{NNN}.md`. Ground the entry by running `git status` and `git diff --stat`. Include a `### Lessons Applied` section covering `fix-all-errors`.

### Step 2: Update Progress Index

Read and edit `{spec_path}/progress/index.yaml` to register the new session.

### Step 3: Update Task Status

Read and edit `{spec_path}/tasks/index.yaml`. Update `status`, `failure_count`, `last_failure_reason`, `current_phase`, and `next_task` fields per the standard documentation template rules.

### Step 4: Evaluate Diagrams

This task has no diagrams. Skip this step.

### Step 5: Commit Message

Format: `[ce-1-2]: feat - brief summary`. Include Co-Authored-By with your actual model name.

### Step 6: Process Reflection

Write to `{spec_path}/tasks/ce-1-2/handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
