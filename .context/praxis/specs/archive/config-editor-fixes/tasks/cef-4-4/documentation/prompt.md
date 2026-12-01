# Documentation: cef-4-4 — Stabilise select.options key ordering (SD-1)

You are the documentation step in the cef-4-4 pipeline. The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git commands.

## Context

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-4-4`
- `task_title`: "Stabilise select.options key ordering (SD-1)"
- `task_complexity`: `30min`
- `prescribed_lessons`: `[]`
- `diagrams`: `[]` (Step 4 skipped)

Honour `task_status_intent` from the orchestrator if provided.

## Step 1: Write the Progress Session File

Determine session number: `last_session + 1`, zero-padded to 3 digits.

Write `.claude/specs/config-editor-fixes/progress/session-{NNN}.md`. CRITICAL: never `/tmp/`.

Use `.claude/templates/session.md` standard variant (or retry per `is_retry`).

Ground in reality — `git status` and `git diff --stat` to see actual changes.

No `### Lessons Applied` section needed (no lessons prescribed). If the generator applied any uninstructed lessons (e.g., `fix-all-errors` for sweeping sibling cases), include a brief mention of those.

Write as flowing prose with markdown.

## Step 2: Update the Progress Index

Read `.claude/specs/config-editor-fixes/progress/index.yaml`. Edit:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-4-4
    task_title: "Stabilise select.options key ordering (SD-1)"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Write `.md` first, then Edit index.

## Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`.

**Task-level (find `id: cef-4-4`):**

1. **status**: `passed` or `failed`
2. **failure_count**: if failed, increment; if passed, leave
3. **last_failure_reason**: if failed, brief reason; if passed, clear

**Top-level fields:**

4. **current_phase**: cef-4-4 is phase 4. If `current_phase` < 4, update to 4.
5. **next_task**: compute next:
   - (a) Retry candidates first
   - (b) Next pending whose deps are all `passed`/`superseded`
   - None: `null`
   
   If cef-4-4 passed, the next task should be `cef-4-5`.

Note phase completion if all phase 4 tasks are now `passed` or `superseded`.

## Step 4: Evaluate Diagrams

Skipped — `diagrams: []` for this task.

## Step 5: Craft the Commit Message

Format `[task-id]: type - brief summary`. Type: `fix`.

Suggested:

```
[cef-4-4]: fix - Stabilise select.options key ordering on save

The transformer's select case now appends options before display/searchable/
multiple, matching the canonical authoring order in showcase.yaml. Resolves
SD-1 (fontSize select keys reordered on round-trip) from the Phase 3 audit.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

If the generator extended the fix to sibling cases (per fix-all-errors discipline), note that in the body.

First line under 72 characters. Adapt to actual changes via `git status` + `git diff --stat`.

## Step 6: Write Process Reflection

Write `.claude/specs/config-editor-fixes/tasks/cef-4-4/handoffs/process-reflection-documentation.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

## Output Format

Return per `.claude/templates/handoff/documentation-result.md`. Include session path/number, status updates applied, commit message (orchestrator uses verbatim), phase completion note if applicable.
