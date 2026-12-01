# Documentation: Render edit/create page with React editor mount

Use this template for documentation steps where no deviation occurred. For tasks where the generator reported a deviation from the planned approach, use `.claude/templates/documentation/deviation.md` instead and follow its instructions.

## Your Task

You are the documentation step for task ce-2-1. The generator step has completed and evaluator results are available. Your job is to:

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
- `task_id`: `ce-2-1`
- `task_title`: "Render edit/create page with React editor mount"
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported
- `evaluator_results`: Pass/fail per check type
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: Which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[fix-all-errors]`
- `diagrams`: `[architecture/overall-architecture.md]`

## How to Work

Follow the standard documentation template at `.claude/templates/documentation/standard.md` for the full step-by-step procedure. The key steps are:

### Step 1: Write Progress Session File

Write to `{spec_path}/progress/session-{NNN}.md`. Ground your entry in reality via `git status` and `git diff --stat`.

### Step 2: Update Progress Index

Read and Edit `{spec_path}/progress/index.yaml` — increment `total_sessions`, update `last_session`, append session entry.

### Step 3: Update Task Status and Index Fields

Read and Edit `{spec_path}/tasks/index.yaml`:
- Set `status` to passed or failed
- Update `failure_count` and `last_failure_reason` as appropriate
- Update `current_phase` if this task's phase is higher
- Compute and set `next_task`

### Step 4: Evaluate Diagrams

This task has `diagrams: [architecture/overall-architecture.md]`. The config editor adds a parallel mount path (WordPress → AdminPages → React Editor) alongside the existing post editor path (WordPress → MetaBox → React Editor). Evaluate whether the overall architecture diagram needs updating to show this.

- If the diagram needs a minor addition (adding the AdminPages mount path), invoke `/mermaid-diagram update {path} "{description}"` directly.
- If the change is more significant or you're uncertain, invoke `/mermaid-diagram update-status {path} outdated "..."` to flag for review.

### Step 5: Craft Commit Message

Format: `[ce-2-1]: feat - brief summary`

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/ce-2-1/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format at `.claude/templates/handoff/documentation-result.md`.
