# Documentation: Multi-Select Toggle Mode for ComponentSelectorModal

Use this template for the documentation step. For tasks where the generator reported a deviation from the planned approach, use `deviation.md` format instead.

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
- `task_id`: `cev2-3-1`
- `task_title`: Add multi-select toggle mode to ComponentSelectorModal
- `task_complexity`: 4hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[mock-referential-stability]`
- `diagrams`: `[]` (no diagrams associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: Write to the spec's `progress/` directory. Never write to `/tmp/`.

Ground your progress entry in reality by running `git status` and `git diff --stat`. The generator's report tells you what it intended; the filesystem tells you what actually happened.

When the generator's output includes lessons applied, include a `### Lessons Applied` section. For `mock-referential-stability`, record whether it was applied and how it influenced test authoring.

Write progress entries as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to increment `total_sessions`, update `last_session`, and append a new session entry.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the task entry for `cev2-3-1`:

1. **status**: Set to `passed` or `failed` based on `overall_status`
2. **failure_count**: Increment by 1 if failed; leave unchanged if passed
3. **last_failure_reason**: Brief description if failed; clear if passed

Update top-level index fields:

4. **current_phase**: Update if this task's phase (3) is higher than current value
5. **next_task**: Recompute using priority order: retry candidates (failed, count < 3) then next pending with satisfied dependencies then null

### Step 4: Craft the Commit Message

Format: `[cev2-3-1]: type - message`

Type is one of: feat, fix, refactor, review, chore. For this task, `feat` is appropriate since it adds new functionality.

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/cev2-3-1/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
