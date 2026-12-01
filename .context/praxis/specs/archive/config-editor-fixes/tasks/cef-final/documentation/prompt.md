# Documentation: cef-final — Spec completion

You are the documentation step for cef-final. The generator moved the config-editor-fixes entry from active.yaml to completed.yaml; the evaluator verified the edit. This is the last task in the spec. Your job is to record the final progress session, mark the task passed, set `next_task` to null, craft a closure commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git state-changing commands — the orchestrator handles the closure commit.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-final`
- `task_title`: "Spec completion — remove from active, add to completed"
- `task_complexity`: 15min
- `generator_summary`: generator's report (which date was used, summary text written)
- `evaluator_results`: pass/fail per check (expect all not-applicable except qualitative; qualitative should pass)
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress index
- `is_retry`: retry flag
- `lessons_applied`: `[]` — no lessons prescribed for this task
- `prescribed_lessons`: `[]`
- `diagrams`: `[]` — no diagrams

## How to Work

### Step 1: Write the Progress Session File

Determine next session number: `last_session + 1`. Write the session `.md` file to `.claude/specs/config-editor-fixes/progress/session-{NNN}.md` using `.claude/templates/session.md` (standard variant).

This is the CLOSING session for the spec. The tone should reflect that:

- Ground the entry in reality via `git status` and `git diff --stat` (expect only active.yaml and completed.yaml modified)
- Record the closure fact: config-editor-fixes moved from active to completed, path preserved at `.claude/specs/config-editor-fixes/`
- Record the completion date used in the `completed:` field
- Record the summary text written into `completed.yaml`
- Omit the `### Lessons Applied` section (no lessons prescribed)
- Include a closing paragraph noting the spec's overall outcome: 6 phases delivered, 22 tasks executed, 2 deviations recorded, all acceptance criteria met per cef-review-full's APPROVE verdict

Write as clear flowing prose. This is the last entry — future spec maintainers or archive readers will read it to understand the closure context, so it should stand on its own.

### Step 2: Update the Progress Index

Read and Edit `.claude/specs/config-editor-fixes/progress/index.yaml`:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new number
3. Append the final entry to `sessions`:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-final
    task_title: "Spec completion — remove from active, add to completed"
    status: passed
    type: standard
    file: session-{NNN}.md
    lessons_applied: []
```

Write the `.md` file first, then edit the index.

### Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml` and update the `cef-final` entry:

1. **status** — set to `passed` (expected) or `failed` per `overall_status`. Honour `task_status_intent` if the orchestrator provides one.
2. **failure_count** — if failed, increment. If passed, leave unchanged.
3. **last_failure_reason** — if failed, brief reason. If passed, clear.

Then update top-level index fields:

4. **current_phase** — cef-final's phase is 999. Update `current_phase` to 999 if it is lower (typically it will already be 999 after cef-review-full closed).
5. **next_task** — with cef-final passed, ALL tasks in the spec are now `passed` or `superseded`. Set `next_task: null`. This is the signal that no tasks remain.

If cef-final failed (workflow violation, evaluator found scope issues, etc.), the priority logic takes precedence: cef-final becomes a retry candidate (failed with failure_count < 3). Leave `next_task: cef-final` in that case.

### Step 4: Evaluate Diagrams (Skip)

No diagrams associated with cef-final. Skip.

### Step 5: Craft the Closure Commit Message

This commit closes the spec. Format:

```
[cef-final]: chore - Close config-editor-fixes spec

Moved config-editor-fixes from active.yaml to completed.yaml at
path .claude/specs/config-editor-fixes (folder preserved at
original location per convention). Marked completed {YYYY-MM-DD}.

Spec delivered 6 phases, 22 tasks, 2 recorded deviations.
Acceptance criteria met per full-spec review: showcase round-trip
clean, content-22 inline sections preserved, Content/Options tabs
shown for common-options field types with single-view for
tab/tabs/sections, COMMON_OPTION_HANDLES as single source of
truth co-located with the field component registry.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

If cef-final failed, substitute `fix` for `chore` and name the failure in the body. Keep the first line under 72 chars.

### Step 6: Write Process Reflection

Write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-final/handoffs/process-reflection-documentation.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction.

This is your last process-reflection for this spec — consider whether any pattern recurred across the spec's documentation steps that deserves a note.

## What to NOT do

- Do not move the spec directory to `.claude/specs/archive/config-editor-fixes/`. That is a separate, deliberate archive operation that happens later (if at all) and is not part of spec closure.
- Do not edit `active.yaml` or `completed.yaml` — the generator already did that.
- Do not update `CLAUDE.md` or any root-level file.
- Do not re-read cef-review-full's findings — the review's conclusions are already committed; your job is just to record the closure.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`. This is the final documentation handoff for the spec.
