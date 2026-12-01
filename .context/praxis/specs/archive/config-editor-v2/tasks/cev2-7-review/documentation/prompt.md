# Review Documentation Step: Phase 7 Review

Use this template for the documentation step of the Phase 7 review task. This adapts the standard documentation flow to record review outcomes.

## Your Task

You are the documentation step in a review task pipeline. The review step has produced a report, the human-decision step has recorded decisions, and (if REQUEST_CHANGES was chosen) the review-fix step has applied remediation. Your job is to:

1. Write a progress session recording the review outcome
2. Update the review task's status in the task index
3. Update top-level task index fields (`current_phase`, `next_task`)
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not revisit review findings.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-v2`
- `task_id`: `cev2-7-review`
- `task_title`: Phase 7 review — .wce.yml Onboarding
- `task_complexity`: 1hr
- `review_handoff`: Path to the review report
- `human_decision_handoff`: Path to the human-decision handoff
- `review_fix_handoff`: Path to the review-fix handoff (may be absent for APPROVE path)
- `task_status_intent`: The orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: Current last session number from progress index
- `review_type`: `phase-review`
- `phase_number`: 7
- `lessons_applied`: Any lessons the review-fix step applied

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, human-decision handoff, and review-fix handoff (if present). Extract:

- **From review**: Overall verdict, finding counts by severity, lesson and template recommendations
- **From human-decision**: Which findings approved for remediation, which deferred, verdict on lessons and templates
- **From review-fix (if present)**: Which findings applied, deviations, validation results

### Step 2: Write the Progress Session File

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md`.

CRITICAL: Write to the spec's `progress/` directory, never `/tmp/`.

Content should capture:
- What the review found (finding counts, severity breakdown)
- What the human decided (APPROVE / REQUEST_CHANGES / BLOCK)
- What remediation was applied (if any)
- Lesson and template changes applied (if any)

Ground in reality: run `git status` and `git diff --stat`.

### Step 3: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit to:

1. Increment `total_sessions`
2. Update `last_session`
3. Append new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cev2-7-review
    task_title: "Phase 7 review — .wce.yml Onboarding"
    status: passed | failed
    type: review
    file: session-{NNN}.md
    lessons_applied: []
```

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

1. **status**: Set based on `task_status_intent`
2. **failure_count**: Increment if failed; leave unchanged if passed
3. **last_failure_reason**: Write if failed; clear if passed
4. **current_phase**: Update to 7 if higher than current
5. **next_task**: Compute using priority:
   - (a) Retry candidates: `status: failed` with `failure_count < 3`
   - (b) Next pending: first `status: pending` with dependencies satisfied
   - If none: `null`

### Step 4: Evaluate Diagrams

Skip — this review task has no diagrams.

### Step 5: Craft Commit Message

```
[cev2-7-review]: review - Phase 7 review outcome

Description of review findings and decisions.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### Step 6: Write Process Reflection

Write to `{spec_path}/tasks/cev2-7-review/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using the documentation result handoff format in `.claude/templates/handoff/documentation-result.md`.
