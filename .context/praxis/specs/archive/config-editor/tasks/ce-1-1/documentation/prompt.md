# Documentation: ConfigFileManager class with scoped file I/O

Use this template for the documentation step. If the generator reported a deviation from the planned approach, switch to the deviation format from `.claude/templates/documentation/deviation.md`.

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

- `spec_path`: Absolute path to the spec directory (`.claude/specs/config-editor`)
- `task_id`: `ce-1-1`
- `task_title`: Create ConfigFileManager class with scoped file I/O
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: `[fix-all-errors, acceptance-criteria]`
- `diagrams`: `[architecture/crud-operations.md]`

## How to Work

Follow the standard documentation template at `.claude/templates/documentation/standard.md` for all steps. Key specifics for this task:

### Step 1: Progress Session

Write the session `.md` file to `{spec_path}/progress/session-{NNN}.md`. Ground the entry by running `git status` and `git diff --stat` to see actual file changes. Include a `### Lessons Applied` section covering both `fix-all-errors` and `acceptance-criteria`.

### Step 2: Update Progress Index

Read and edit `{spec_path}/progress/index.yaml` to register the new session.

### Step 3: Update Task Status

Read and edit `{spec_path}/tasks/index.yaml`. Update `status`, `failure_count`, `last_failure_reason`, `current_phase`, and `next_task` fields per the standard documentation template rules.

### Step 4: Evaluate Diagrams

This task lists `architecture/crud-operations.md` in its diagrams array. Read `.claude/diagrams/architecture/crud-operations.md` and assess whether the ConfigFileManager implementation affects it. The plan notes this diagram traces CRUD through the React data layer; the config editor has a parallel CRUD path through PHP file operations. Assess whether the diagram should be updated to show this parallel path or flagged for human review.

### Step 5: Commit Message

Format: `[ce-1-1]: feat - brief summary`. Include Co-Authored-By with your actual model name.

### Step 6: Process Reflection

Write to `{spec_path}/tasks/ce-1-1/handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
