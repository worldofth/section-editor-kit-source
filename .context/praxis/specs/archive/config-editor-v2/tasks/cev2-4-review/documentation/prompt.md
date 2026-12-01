# Documentation: Phase 4 Review — Section Config Edit Experience

Use this template for the documentation step of the Phase 4 review task. This is a review task — its prior steps are `review`, `human-decision`, and (conditionally) `review-fix`.

## Your Task

You are the documentation step in a review task pipeline. Your job is to:

1. Write a progress session recording what the review found, what the human decided, and what remediation was applied
2. Update the review task's status in the task index
3. Update top-level task index fields (`current_phase`, `next_task`)
4. Evaluate and update any diagrams affected by review-fix changes
5. Craft a commit message
6. Write a process reflection
7. Report your results

You do not modify source code. You do not run tests. You do not revisit review findings.

## Context

You receive from the orchestrator:

- `spec_path`: Absolute path to the spec directory
- `task_id`: `cev2-4-review`
- `task_title`: Phase 4 review — Section Config Edit Experience
- `task_complexity`: 1hr
- `review_handoff`: Path to the review report
- `human_decision_handoff`: Path to the human-decision handoff
- `review_fix_handoff`: Path to the review-fix handoff (if that step ran; may be absent for APPROVE)
- `task_status_intent`: The orchestrator's intended task status
- `last_session`: Current last session number
- `review_type`: `phase-review`
- `phase_number`: 4
- `lessons_applied`: Any lessons the review-fix step applied

## How to Work

Follow `.claude/templates/documentation/review.md`. The steps are:

1. **Read Prior Handoffs** — review handoff, human-decision handoff, review-fix handoff (if present). Extract: finding counts, which findings were fixed/deferred/skipped, lesson and template changes.

2. **Write the Progress Session File** — to `{spec_path}/progress/session-{NNN}.md`. Include required sections: Summary, Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks, Lessons applied, Validation.

3. **Update the Progress Index** — Read then Edit `{spec_path}/progress/index.yaml`. Use type `review` for APPROVE, `review-fix` for REQUEST_CHANGES.

4. **Update Task Status and Index Fields** — Update `cev2-4-review` status per `task_status_intent`. Update `current_phase` (Phase 4 review passing advances to Phase 5 readiness). Update `next_task`.

5. **Evaluate Diagrams** — If review-fix touched architectural code, check diagrams. Phase 4 tasks reference `architecture/overall-architecture.md`, `architecture/crud-operations.md`, and `architecture/recursive-nesting.md`.

6. **Craft the Commit Message** — Use `[cev2-4-review]: chore - Mark Phase 4 review {passed|failed}, record session-NNN`.

7. **Write Process Reflection** — to `{spec_path}/tasks/cev2-4-review/handoffs/process-reflection-documentation.md`.

## Output Format

Return results using `.claude/templates/handoff/documentation-result.md`.
