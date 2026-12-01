# Documentation: cef-6-1 — COMMON_OPTION_HANDLES constant

You are the documentation step for cef-6-1. The generator added a single exported constant and the evaluator validated it. Your job is to record what happened, update indexes, craft a commit message, and write a brief process reflection.

You do not modify source code. You do not run tests. You do not run git state-changing commands — the orchestrator handles commits after you return.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-6-1`
- `task_title`: "Define COMMON_OPTION_HANDLES constant in FieldRenderer"
- `task_complexity`: 15min
- `generator_summary`: what the generator reported
- `evaluator_results`: pass/fail per check
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator reported applying (none prescribed for this task)
- `prescribed_lessons`: `[]` — no lessons prescribed
- `diagrams`: `[]` — no diagrams associated

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `.claude/specs/config-editor-fixes/progress/session-{NNN}.md` (zero-padded 3 digits). Use `.claude/templates/session.md` (standard or retry variant).

Ground the entry in reality by running `git status` and `git diff --stat` first. The change should be a small addition to `src/components/fields/FieldRenderer.tsx`.

Omit the `### Lessons Applied` section — no lessons were prescribed.

Write as clear flowing prose. A session entry for a 15-minute constant-addition task should be short.

### Step 2: Update the Progress Index

Read and Edit `.claude/specs/config-editor-fixes/progress/index.yaml`:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new number
3. Append a new entry to `sessions`:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-6-1
    task_title: "Define COMMON_OPTION_HANDLES constant in FieldRenderer"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Write the `.md` file first, then edit the index — this order keeps the index consistent.

### Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml` and update the `cef-6-1` entry:

1. **status** — set to `passed` or `failed` per `overall_status`. If the orchestrator passed a `task_status_intent`, honour it over the raw status.
2. **failure_count** — if failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason** — if failed, brief one-line reason. If passed, clear it.

Then update top-level index fields:

4. **current_phase** — cef-6-1's phase is 6. If `current_phase` is less than 6, update it to 6. Otherwise, leave it.
5. **next_task** — compute per priority order:
   - (a) Retry candidates: any task with `status: failed` and `failure_count < 3`
   - (b) Next pending task: first `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position
   - If no tasks remain, set `next_task: null`

   With cef-6-1 passed, the next task will typically be `cef-6-2`.

### Step 4: Evaluate Diagrams (Skip)

No diagrams are associated with this task. Skip this step entirely.

### Step 5: Craft the Commit Message

Format: `[cef-6-1]: feat - Add COMMON_OPTION_HANDLES constant to FieldRenderer`

```
[cef-6-1]: feat - Add COMMON_OPTION_HANDLES constant to FieldRenderer

Export a readonly tuple of the five handles that every common-options
field-type YAML declares (showWhenField, showWhenValue, validation,
adornment, triggersPreviewRefresh). Co-located with the FIELD_COMPONENTS
registries as the single source of truth. Consumed by cef-6-2 to
partition the field editor into Content / Options tabs.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. If the task failed, substitute `fix` for `feat` and note the failure reason in the body.

### Step 6: Write Process Reflection

Write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-6-1/handoffs/process-reflection-documentation.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
