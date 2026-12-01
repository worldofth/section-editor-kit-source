# Documentation: Recursive nesting for tabs and repeater field types

Use this template for the documentation step. No deviation is expected.

## Your Task

You are the documentation step. The generator has completed and evaluator results are available. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Evaluate and update any diagrams associated with the task
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests.

## Context

You receive from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-v2`
- `task_id`: `cev2-4-2`
- `task_title`: Recursive nesting for tabs and repeater field types
- `task_complexity`: 4hr
- `generator_summary`: What the generator reported
- `evaluator_results`: Pass/fail per check type
- `overall_status`: `passed` or `failed`
- `last_session`: Current last session number
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: Which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[]` (none prescribed)
- `diagrams`: `[architecture/recursive-nesting.md]`

## How to Work

Follow `.claude/templates/documentation/standard.md`. The steps are:

1. **Write the Progress Session File** — to `{spec_path}/progress/session-{NNN}.md`. Ground in reality via `git status` and `git diff --stat`.

2. **Update the Progress Index** — Read then Edit `{spec_path}/progress/index.yaml`.

3. **Update Task Status and Index Fields** — Read then Edit `{spec_path}/tasks/index.yaml`. Update `status`, `failure_count`, `last_failure_reason`, `current_phase`, `next_task`.

4. **Evaluate Diagrams** — This task has one diagram: `architecture/recursive-nesting.md`. Read it and assess whether the recursive nesting implementation affects what it shows. If the tabs/repeater nesting structure was implemented differently than the diagram depicts, flag for update.

5. **Craft the Commit Message** — Use `[cev2-4-2]: feat - brief summary` format.

6. **Write Process Reflection** — to `{spec_path}/tasks/cev2-4-2/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using `.claude/templates/handoff/documentation-result.md`.
