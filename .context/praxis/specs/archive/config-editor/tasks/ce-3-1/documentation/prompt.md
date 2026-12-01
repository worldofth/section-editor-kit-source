# Documentation Step: Author section meta-config YAML

Use the deviation template (`documentation/deviation.md`) for this task. The section meta-config is the largest single artifact in the spec (8hr complexity), with the highest deviation risk — the plan explicitly flags it as the "critical reality test" for showWhen limitations and repeater depth. The generator has significant latitude to discover that some field types can't be represented as planned, requiring workarounds.

If the generator's handoff reports "Deviations: None", you may use the standard documentation format instead. But default to the deviation format given this task's risk profile.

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

- `spec_path`: Absolute path to the spec directory (e.g., `.claude/specs/config-editor`)
- `task_id`: ce-3-1
- `task_title`: Author section meta-config YAML
- `task_complexity`: 8hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: [premature-abstraction, config-enablement]
- `diagrams`: [] (no diagrams associated with this task)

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

When the generator's output includes lessons applied, include a `### Lessons Applied` section. For each prescribed lesson (`premature-abstraction`, `config-enablement`), record whether it was applied and how it influenced implementation.

Pay special attention to deviations. This task has high deviation risk. If the generator reports deviations (e.g., showWhen limitations requiring workarounds, field types that couldn't be represented, recursive nesting issues), document them thoroughly — what was planned, what actually happened, and why the deviation was necessary.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set to `passed` or `failed` based on `overall_status`
2. **failure_count**: If failed, increment by 1
3. **last_failure_reason**: If failed, write brief description; if passed, clear it
4. **current_phase**: Update if this task's phase is higher
5. **next_task**: Compute using priority order (retry candidates → next pending with satisfied dependencies → null)

### Step 4: Evaluate Diagrams

This task has no associated diagrams (`diagrams: []`). Skip this step.

### Step 5: Craft the Commit Message

```
[ce-3-1]: feat - Author section meta-config YAML

{Description of what was authored — the meta-config covering all 32+ field types
with showWhen cascading, plus the PHP glue to load it in AdminPages.}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/ce-3-1/handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
