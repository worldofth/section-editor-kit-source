# Standard Documentation Step: cev2-2-1

Use this template for documentation steps where no deviation occurred. For tasks where the generator reported a deviation from the planned approach, use `deviation.md` instead.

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

- `spec_path`: Absolute path to the spec directory (e.g., `.claude/specs/config-editor-v2`)
- `task_id`: `cev2-2-1`
- `task_title`: Add field-type loading and update AdminPages
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: [] (no lessons prescribed for this task)
- `diagrams`: ["architecture/overall-architecture.md"]

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits (e.g., `session-016.md`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.claude/templates/session.md`. Choose the appropriate variant:

- **Standard session**: Normal completion, no deviation
- **Retry session**: This was a retry of a previously failed task (`is_retry` is true)

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes.

Write progress entries as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Incorporate details naturally into sentences rather than fragmenting them into bullet lists.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array with number, timestamp, task_id, task_title, status, type, file, and lessons_applied fields.

The two-step order matters: Write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the following fields:

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason**: If failed, write a brief description. If passed, clear to empty.
4. **current_phase**: Update to 2 if task passes (since this is phase 2).
5. **next_task**: Compute the next task to execute using the priority order: retry candidates (failed, count < 3) then next pending task with satisfied dependencies.

### Step 4: Evaluate Diagrams

This task's `diagrams` array contains `["architecture/overall-architecture.md"]`.

Read the diagram at `.claude/diagrams/architecture/overall-architecture.md`. Assess whether the field-type loading changes affect what the diagram shows. The addition of a field-type loader to AdminPages may require updating the architecture diagram to show the new data flow (field-type YAMLs -> AdminPages -> React editor).

Follow the impact assessment guidelines: make direct updates for mechanical changes, flag for review when the change fundamentally alters the flow.

### Step 5: Craft the Commit Message

Create a commit message following the `[task-id]: type - message` format:

```
[cev2-2-1]: feat - brief summary

Detailed description written as flowing prose.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Use `feat` as the type (new capability).

### Step 6: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/cev2-2-1/handoffs/process-reflection-documentation.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
