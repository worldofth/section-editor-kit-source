# Standard Documentation Step Template

Use this template for documentation steps where no deviation occurred. For tasks where the generator reported a deviation from the planned approach, use `deviation.md` instead.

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
- `task_id`: `cev2-5-1`
- `task_title`: Update ConfigTransformer for new field-type form shapes
- `task_complexity`: 4hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: `[acceptance-criteria]`
- `diagrams`: `[]` (no diagrams for this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/`.

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes.

When the generator's output includes lessons applied, include a `### Lessons Applied` section in the session file.

Write progress entries as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set to `passed` or `failed` based on `overall_status`
2. **failure_count**: If failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason**: If failed, brief description. If passed, clear.
4. **current_phase**: Update if task's phase is higher than current.
5. **next_task**: Compute next task using priority order: retry candidates (failed, count < 3) → next pending with satisfied dependencies → null.

### Step 4: Craft the Commit Message

Format: `[cev2-5-1]: type - brief summary`

Type is one of: feat, fix, refactor, review, chore. For this task, `feat` is appropriate since it adds new capability to the transformer.

```
[cev2-5-1]: feat - brief summary

Detailed description as flowing prose.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### Step 5: Write Process Reflection

Write to `{spec_path}/tasks/cev2-5-1/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
