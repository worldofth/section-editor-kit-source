# Documentation: disc-7-2 — Routes.md Update for Evolution-Loop and Synthesis Routes

You are the documentation step for disc-7-2. The generator has applied a targeted Edit to `.frameworks/discovery/routes.md` (rewriting the Status paragraph and conditionally fixing any trigger-phrase parity drift), and the evaluator has produced a verdict. Your job is to write a progress session, update the task and progress indexes, evaluate diagrams (none for this task), craft a commit message, write a process reflection, and report your results.

This is a **standard-template** task. The generator's deliverable is a mechanical Edit with a well-specified shape; deviation-style recording is unnecessary unless the generator's handoff reports something unusual.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands — the orchestrator handles commits after this step returns.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-7-2`
- `task_title`: "Update routes.md for evolution-loop and synthesis routes"
- `task_complexity`: `30min`
- `generator_summary`: what the generator reported
- `evaluator_results`: the evaluator's verdict and findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator reported applying — empty for this task (lessons array is `[]`)
- `prescribed_lessons`: `[]`
- `diagrams`: empty array

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `.context/praxis/specs/discovery-framework/progress/session-{NNN}.md` (zero-padded).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard variant applies — use deviation only if the generator's handoff reports an unexpected deviation.

Ground the entry in reality: run `git status` and `git diff --stat` to see actual file changes.

Required sections:

- **Summary**: one or two sentences capturing the routes.md update — the Status paragraph rewrite and any trigger-phrase parity edits.
- **What changed in routes.md**: name the Status paragraph rewrite (the four category-session skills, the two evolution routes, the synthesis route are now marked authored; only the orchestrator remains target-only). If trigger-phrase parity edits were applied, name each route whose clause was updated.
- **Lessons Applied**: omit this section. The prescribed lessons array is empty for this task.
- **Evaluator outcome**: name the verdict, phases run (S, P, Po, Q), and any findings.

Write as flowing prose, following the prose-over-lists convention.

## Step 2 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append the new entry:

```yaml
  - number: {N}
    timestamp: {ISO-8601 timestamp}
    task_id: disc-7-2
    task_title: "Update routes.md for evolution-loop and synthesis routes"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Write the `.md` file first, then Edit the index.

## Step 3 — Update Task Status and Index Fields

Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Update:

**Task-level fields** (find the entry for `disc-7-2`):

1. `status`: `passed` or `failed`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

**Top-level index fields**:

4. `current_phase`: should already be 7 from disc-7-1. Leave unchanged.
5. `next_task`: recompute. Expected next pending task is `disc-7-review` (its dependencies are disc-7-1 and disc-7-2, both passed).

The task's `folder` field was populated by `create-next-task`; do not modify it.

## Step 4 — Evaluate Diagrams

Skip. The task's `diagrams` array is empty.

## Step 5 — Craft the Commit Message

Format: `[disc-7-2]: chore - Update routes.md Status paragraph for Phase 6 and Phase 7 authoring` for normal completion. Type `chore` because the deliverable is a documentation update without new functionality.

```
[disc-7-2]: chore - Update routes.md for Phase 6 and Phase 7 authoring

Rewrite the Status paragraph in .frameworks/discovery/routes.md to mark
category-retrospective, review-questions, and synthesise-foundation as
authored. The discovery orchestrator under Workshop is now the only
remaining target-only route, slated for Phase 8.{trigger-phrase parity
sentence if any edits applied}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters. If the task failed, note the failure reason.

## Step 6 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-7-2/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated
- The commit message
- Whether phase 7 is complete (it is not yet — disc-7-review remains)
