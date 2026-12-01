# Review Documentation Step: Phase 1 — Field-Type YAML Authoring

Use this template for the documentation step of a review task. Review tasks have a different pipeline shape — their prior steps are review, human-decision, and (conditionally) review-fix.

## Your Task

You are the documentation step in a review task pipeline. The review step has produced a review report, the human-decision step has recorded decisions, and (if REQUEST_CHANGES was chosen) the review-fix step has applied remediation. Your job is to:

1. Write a progress session recording review outcomes
2. Update the review task's status in the task index
3. Update top-level task index fields (current_phase, next_task)
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not revisit review findings.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-v2`
- `task_id`: `cev2-1-review`
- `task_title`: Phase 1 review — Field-Type YAML Authoring
- `task_complexity`: 1hr
- `review_handoff`: Path to the review report
- `human_decision_handoff`: Path to the human-decision handoff
- `review_fix_handoff`: Path to the review-fix handoff (may be null for APPROVE)
- `task_status_intent`: The orchestrator's intended status (passed or failed)
- `last_session`: Current last session number from progress index
- `review_type`: phase-review
- `phase_number`: 1
- `lessons_applied`: Any lessons the review-fix step applied

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, human-decision handoff, and review-fix handoff (if present). Extract: verdict, finding counts, human decisions, remediation applied.

### Step 2: Write the Progress Session File

Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded). CRITICAL: Write to the spec's `progress/` directory.

Include: summary, review findings, human decisions, remediation applied (if any), deferrals, validation results. Write as flowing prose.

### Step 3: Update the Progress Index

Read then Edit `{spec_path}/progress/index.yaml`. Use `type: review` for clean APPROVE, `type: review-fix` when review-fix ran.

### Step 4: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:
- **status**: Based on `task_status_intent`
- **failure_count**: Increment if failed
- **last_failure_reason**: Write reason if failed, clear if passed
- **current_phase**: Update if this phase is higher than current
- **next_task**: Recompute using priority order

### Step 5: Craft the Commit Message

For APPROVE: `[cev2-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN`

For REQUEST_CHANGES after fix: `[cev2-1-review]: chore - Mark Phase 1 review passed, record session-NNN`

For BLOCK: `[cev2-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN`

Use your actual model name in Co-Authored-By. Keep first line under 72 characters.

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/cev2-1-review/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
