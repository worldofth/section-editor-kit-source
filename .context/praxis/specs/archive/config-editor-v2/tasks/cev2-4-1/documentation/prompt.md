# Documentation: Wire up section config editing with field-type section list

Use this template for the documentation step. No deviation is expected — the task has a well-specified implementation with clear constraints.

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

- `spec_path`: Absolute path to the spec directory (`.claude/specs/config-editor-v2`)
- `task_id`: `cev2-4-1`
- `task_title`: Wire up section config editing with field-type section list
- `task_complexity`: 4hr
- `generator_summary`: What the generator reported
- `evaluator_results`: Pass/fail per check type
- `overall_status`: `passed` or `failed`
- `last_session`: Current last session number from the progress index
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: Which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[acceptance-criteria]`
- `diagrams`: `[architecture/overall-architecture.md, architecture/crud-operations.md]`

## How to Work

Follow the standard documentation step template at `.claude/templates/documentation/standard.md`. The steps are:

1. **Write the Progress Session File** — to `{spec_path}/progress/session-{NNN}.md`. Ground in reality via `git status` and `git diff --stat`. Include a `### Lessons Applied` section for the acceptance-criteria lesson.

2. **Update the Progress Index** — Read then Edit `{spec_path}/progress/index.yaml`. Increment `total_sessions`, update `last_session`, append session entry.

3. **Update Task Status and Index Fields** — Read then Edit `{spec_path}/tasks/index.yaml`. Update `status`, `failure_count`, `last_failure_reason`, `current_phase`, `next_task`.

4. **Evaluate Diagrams** — This task has two diagrams: `architecture/overall-architecture.md` and `architecture/crud-operations.md`. Read each and assess whether the wiring of field-type configs through the React rendering pipeline affects what they show. The overall architecture diagram may need updating if it depicts the config editor data flow. The CRUD operations diagram may need updating if it shows how sections are added/edited.

5. **Craft the Commit Message** — Use `[cev2-4-1]: feat - brief summary` format.

6. **Write Process Reflection** — to `{spec_path}/tasks/cev2-4-1/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format at `.claude/templates/handoff/documentation-result.md`.
