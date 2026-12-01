# Review Documentation Step: Phase 5 — ConfigTransformer Update

You are the documentation step in a review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if REQUEST_CHANGES was chosen) the review-fix step has applied remediation. Your job is to record the outcome.

## Your Task

1. Write a progress session recording what the review found, what the human decided, and what the review-fix step (if any) applied
2. Update the review task's status in the task index
3. Update top-level task index fields (current_phase, next_task)
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not revisit review findings.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory
- `task_id`: `cev2-5-review`
- `task_title`: Phase 5 review — ConfigTransformer Update
- `task_complexity`: 1hr
- `review_handoff`: Path to the review report
- `human_decision_handoff`: Path to the human-decision handoff
- `review_fix_handoff`: Path to the review-fix handoff (if that step ran)
- `task_status_intent`: The orchestrator's intended task status
- `last_session`: Current last session number
- `review_type`: `phase-review`
- `phase_number`: 5
- `lessons_applied`: Any lessons the review-fix step applied

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, human-decision handoff, and review-fix handoff (if present). Extract:

- From review: overall verdict, finding counts, lesson/template recommendations
- From human-decision: which findings approved, which skipped/deferred, lesson/template verdicts
- From review-fix (if present): findings applied, validation results, follow-on tasks

### Step 2: Write the Progress Session File

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md`.

CRITICAL: Write to the spec's `progress/` directory.

Required sections: Summary, Review findings, Human decisions, Remediation applied (if any), Deferrals, Lessons applied, Validation.

Write as clear flowing prose.

### Step 3: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, Edit to increment total_sessions, update last_session, append entry with type `review` or `review-fix`.

### Step 4: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Based on `task_status_intent.status`
2. **failure_count**: Increment if failed
3. **last_failure_reason**: Brief reason if failed, clear if passed
4. **current_phase**: Advance if review task's phase is higher. When Phase 5 review passes, current_phase should advance to reflect Phase 5 completion.
5. **next_task**: Recompute: retry candidates → next pending with satisfied deps → null. After Phase 5 passes, the next task is cev2-6-1 (content-type section picker).

### Step 5: Craft the Commit Message

For APPROVE: `[cev2-5-review]: chore - Mark Phase 5 review passed, record session-NNN`
For REQUEST_CHANGES with fixes: `[cev2-5-review]: chore - Mark Phase 5 review passed, record session-NNN`
For BLOCK: `[cev2-5-review]: chore - Mark Phase 5 review failed (blocked), record session-NNN`

Use your actual model name in the Co-Authored-By line.

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/cev2-5-review/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`.
