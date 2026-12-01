# Review Documentation Step: cev2-2-review

Use this template for the documentation step of a review task. Review tasks have a different pipeline shape than implementation tasks — their prior steps are `review`, `human-decision`, and (conditionally) `review-fix`.

## Your Task

You are the documentation step in a review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to:

1. Write a progress session recording what the review found, what the human decided, and what the review-fix step (if any) applied
2. Update the review task's status in the task index
3. Update top-level task index fields (`current_phase`, `next_task`)
4. Evaluate and update any diagrams affected by review-fix changes
5. Craft a commit message for any uncommitted review-related artifacts
6. Write a process reflection
7. Report your results

You do not modify source code. You do not run tests. You do not revisit review findings.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory (`.claude/specs/config-editor-v2`)
- `task_id`: `cev2-2-review`
- `task_title`: Phase 2 review — PHP Field-Type Discovery
- `task_complexity`: 1hr
- `review_handoff`: Path to the review step's handoff artifact (review report)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact (if review-fix ran)
- `task_status_intent`: The intended final status based on the human's decision:
  - APPROVE -> status: passed
  - REQUEST_CHANGES after successful review-fix -> status: passed
  - REQUEST_CHANGES with unresolved findings -> status: failed
  - BLOCK -> status: failed
- `last_session`: The current last session number from the progress index
- `diagrams`: [] (no diagrams associated with the review task itself)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory at `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: Write to the spec's `progress/` directory, never to `/tmp/`.

The session should record: what the review found (summary of findings by severity), what the human decided (APPROVE/REQUEST_CHANGES/BLOCK and any scoping), what the review-fix step applied (if it ran), and the final outcome.

Write as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to increment `total_sessions`, update `last_session`, and append a new session entry with `type: review` (or `type: review-fix` if remediation was applied).

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the cev2-2-review task entry:

1. **status**: Set based on `task_status_intent`
2. **failure_count**: Increment if failed, leave unchanged if passed
3. **last_failure_reason**: Write brief description if failed, clear if passed
4. **current_phase**: Update if this task's phase is higher than current
5. **next_task**: Compute the next task using priority order (retry candidates, then next pending with satisfied dependencies)

### Step 4: Evaluate Diagrams

The review task itself has no diagrams array. However, if the review-fix step modified code, check whether any diagrams referenced by cev2-2-1 (specifically `architecture/overall-architecture.md`) need updating based on the review-fix changes.

### Step 5: Craft the Commit Message

```
[cev2-2-review]: review - Phase 2 review outcome

Description of review outcome written as flowing prose.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

If review-fix ran and made code changes, the commit message should reflect that remediation was applied.

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/cev2-2-review/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format in `.claude/templates/handoff/documentation-result.md`.
