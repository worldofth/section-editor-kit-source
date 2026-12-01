# Review Documentation Step — Phase 6

Use this template for the documentation step of the Phase 6 review task. Review tasks have a different pipeline shape than implementation tasks — their prior steps are `review`, `human-decision`, and (conditionally) `review-fix`.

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

- `spec_path`: Absolute path to the spec directory
- `task_id`: `cev2-6-review`
- `task_title`: Phase 6 review — Content-Type Edit Experience
- `task_complexity`: 1hr
- `review_handoff`: Path to the review step's handoff artifact (review report)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact (may be absent if APPROVE or BLOCK)
- `task_status_intent`: Object indicating the intended final status:
  - APPROVE -> status: passed
  - REQUEST_CHANGES after successful review-fix -> status: passed
  - REQUEST_CHANGES with unresolved findings -> status: failed
  - BLOCK -> status: failed

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number from the progress index. Write the session `.md` file to `{spec_path}/progress/session-{NNN}.md`.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/`.

The progress session for a review task should capture:

- What the review found (summary of findings by severity, not the full report)
- What the human decided (APPROVE/REQUEST_CHANGES/BLOCK and rationale)
- What the review-fix applied (if it ran): inline fixes, deferred tasks, lesson changes, template changes
- The final outcome: passed cleanly, passed after fixes, or failed

Write as clear flowing prose. Ground in reality by running `git status` and `git diff --stat`.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to increment `total_sessions`, update `last_session`, and append the new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cev2-6-review
    task_title: Phase 6 review — Content-Type Edit Experience
    status: passed | failed
    type: review
    file: session-{NNN}.md
    lessons_applied: []
```

Write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set according to `task_status_intent`.
2. **failure_count**: If status is `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write brief description. If `passed`, clear to empty.
4. **current_phase**: If this task's phase (6) is higher than `current_phase`, update it.
5. **next_task**: Compute using priority order: retry candidates -> next pending with satisfied dependencies -> null.

### Step 4: Evaluate Diagrams (Conditional)

If the review-fix step ran and modified code, check whether any diagrams need updating. The review task itself has no `diagrams` array, but review-fix changes may affect existing diagrams. If no review-fix ran (APPROVE path), skip this step.

### Step 5: Craft the Commit Message

```
[cev2-6-review]: chore - Phase 6 review [outcome]

Summary of review findings and human decision.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use `chore` for clean passes, `review` if review-fix changes were made.

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/cev2-6-review/handoffs/process-reflection-documentation.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
