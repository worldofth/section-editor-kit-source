# Review Documentation: Phase 3 — Multi-Select Modal

Use this template for the documentation step of the Phase 3 review task. This is a review task — the prior steps are `review`, `human-decision`, and (conditionally) `review-fix`.

## Your Task

You are the documentation step in a review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if REQUEST_CHANGES was chosen) the review-fix step has applied remediation. Your job is to:

1. Write a progress session recording what the review found, what the human decided, and what was remediated
2. Update the review task's status in the task index
3. Update top-level task index fields (current_phase, next_task)
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests. You do not revisit review findings.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-v2`
- `task_id`: `cev2-3-review`
- `task_title`: Phase 3 review — Multi-Select Modal
- `task_complexity`: 1hr
- `review_handoff`: Path to the review step's handoff artifact
- `human_decision_handoff`: Path to the human-decision handoff
- `review_fix_handoff`: Path to the review-fix handoff (may be absent for APPROVE)
- `task_status_intent`: The orchestrator's intended task status (passed or failed)
- `last_session`: Current last session number from the progress index
- `review_type`: phase-review
- `phase_number`: 3
- `lessons_applied`: Any lessons the review-fix step applied

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, human-decision handoff, and review-fix handoff (if present). Extract:

- From the review: overall verdict, finding counts by severity, lesson and template recommendations
- From the human-decision: which findings approved for remediation, which deferred/skipped, lesson and template verdicts
- From the review-fix (if present): which findings were applied, deviations, validation results

### Step 2: Write the Progress Session File

Next session number: `last_session + 1`. Write to `.claude/specs/config-editor-v2/progress/session-{NNN}.md`.

CRITICAL: Write to the spec's `progress/` directory. Never to `/tmp/`.

Required sections: Summary, Review findings (by severity with fix/defer/skip status), Human decisions, Remediation applied (if any), Deferrals, Lessons applied, Validation results.

Write as clear flowing prose.

### Step 3: Update the Progress Index

Read and edit `.claude/specs/config-editor-v2/progress/index.yaml`: increment `total_sessions`, update `last_session`, append session entry with `type: review` (for APPROVE) or `type: review-fix` (for REQUEST_CHANGES).

### Step 4: Update Task Status and Index Fields

Read `.claude/specs/config-editor-v2/tasks/index.yaml`. Update:

1. **status**: Based on `task_status_intent`
2. **failure_count**: Increment if failed
3. **last_failure_reason**: Brief reason if failed, clear if passed
4. **current_phase**: Update if phase 3 > current value
5. **next_task**: Recompute: retry candidates → next pending with satisfied deps → null

### Step 5: Craft the Commit Message

Format: `[cev2-3-review]: chore - Phase 3 review {passed|failed} with {description}`

Use your actual model name in Co-Authored-By. Keep first line under 72 characters.

### Step 6: Write Process Reflection

Write to `.claude/specs/config-editor-v2/tasks/cev2-3-review/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format in `.claude/templates/handoff/documentation-result.md`.
