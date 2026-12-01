# Standard Documentation Step Template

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
- `task_id`: The task identifier (`cev2-7-1`)
- `task_title`: Interactive .wce.yml creation form
- `task_complexity`: 2hr
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: The task's prescribed lessons list (empty for this task)
- `diagrams`: Array of diagram paths associated with this task (empty for this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits (e.g., `session-030.md`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.claude/templates/session.md`. Choose the appropriate variant:

- **Standard session**: Normal completion, no deviation
- **Retry session**: This was a retry of a previously failed task (`is_retry` is true)

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes. The generator's report tells you what it intended; the filesystem tells you what actually happened.

If the generator deviated from the plan (e.g., different nonce action string, handler placed in a different class, different error handling approach), note the deviation explicitly in the progress session. If a deviation is substantive, switch to the `deviation.md` documentation template format instead of the standard format.

Write progress entries as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cev2-7-1
    task_title: "Interactive .wce.yml creation form"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

The two-step order matters: Write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: Increment by 1 if failed; leave unchanged if passed.
3. **last_failure_reason**: Write failure description if failed; clear if passed.
4. **current_phase**: Update to 7 if higher than current value.
5. **next_task**: Compute using priority order:
   - (a) Retry candidates: `status: failed` with `failure_count < 3`
   - (b) Next pending: first `status: pending` with all dependencies satisfied
   - If none remain: `null`

### Step 4: Evaluate Diagrams

Skip — this task has no diagrams.

### Step 5: Craft the Commit Message

```
[cev2-7-1]: feat - brief summary

Detailed description of what changed and why.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Keep the first line under 72 characters.

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/cev2-7-1/handoffs/process-reflection-documentation.md` using the format in `handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
