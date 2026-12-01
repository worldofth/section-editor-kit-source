# Documentation: e2e-1-review — Record Phase 1 Review Outcome

You are the documentation step for the review task `e2e-1-review`. The review step, human-decision step, and (conditionally) review-fix step have completed; their handoffs are available. Follow the review-pipeline documentation flow defined in `.context/praxis/templates/documentation/review.md`, with the task-specific notes below.

Do NOT use `documentation/standard.md` or `documentation/deviation.md` — those templates expect a generator/evaluator pair, which the review pipeline does not have. This task uses `documentation/review.md` because the prior steps are `review`, `human-decision`, and (conditionally) `review-fix`.

## Task Identity (passed by the orchestrator)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-1-review`
- `task_title`: "Phase 1 review — infrastructure scaffold"
- `task_complexity`: 1hr
- `phase`: 1
- `review_type`: `phase-review`
- `phase_number`: 1
- `prescribed_lessons`: `[]`
- `diagrams`: `[]`

## Handoff Inputs (orchestrator-passed)

- `review_handoff`: `handoffs/review-result-{iteration}.md` (always present; contains the report's three sections + Phase 1-Specific Analyses appendix)
- `human_decision_handoff`: `handoffs/human-decision-result-{iteration}.md` (always present; contains the three decision verdicts)
- `review_fix_handoff`: `handoffs/review-fix-result-{iteration}.md` (present ONLY if the human chose REQUEST_CHANGES or BLOCK on Decision 1, OR any Decision 2/3 entry was Approve/Modify; absent for clean APPROVE outcomes with no metadata changes)

## Task Status Intent (orchestrator-passed)

The orchestrator passes `task_status_intent` based on the review outcome:

- **APPROVE** (Decision 1 = APPROVE) → `status: passed`, `failure_count` unchanged
- **REQUEST_CHANGES with successful review-fix** (review-fix-handoff reports clean validation, all in-scope findings fixed) → `status: passed`, `failure_count` unchanged
- **REQUEST_CHANGES with unresolved findings** (review-fix-handoff reports validation failure or scope rollback) → `status: failed`, `failure_count` += 1
- **BLOCK** (Decision 1 = BLOCK) → `status: failed`, `failure_count` += 1

Honour the orchestrator's `task_status_intent` over the raw verdict — the orchestrator has visibility into the full handoff chain that the documentation step does not.

## Task-Specific Notes

In Step 6 (Craft the Commit Message), the format depends on the outcome:

- **APPROVE (clean)**: `[e2e-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN`
- **APPROVE / REQUEST_CHANGES with review-fix landed**: `[e2e-1-review]: chore - Mark Phase 1 review passed, record session-NNN`. Note in the body that the review-fix wave commits already landed before the documentation step ran; this commit covers only documentation artifacts (session, indexes, handoffs).
- **BLOCK or unresolved REQUEST_CHANGES**: `[e2e-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN`. Note the blocking finding in the body.

In Step 4 (Update Task Status and Index Fields):

- If `task_status_intent.status` is `passed`, update `current_phase` from 1 to 2 (Phase 1 is now complete; Phase 2 has only one implementation task whose dependencies are now satisfied: `e2e-2-1`). Set `next_task: e2e-2-1`.
- If `task_status_intent.status` is `failed`, leave `current_phase` at 1. Compute `next_task` per the priority logic (retry candidates first — `e2e-1-review` itself if `failure_count < 3`, or whichever task is most relevant to the blocker).

In Step 5 (Evaluate Diagrams), no diagrams are associated with this review task — the `diagrams` array is empty. Skip this step.

## Lessons Applied

The review-fix handoff (if present) may cite lessons that influenced its remediation approach (e.g., `fix-all-errors` if it fixed pre-existing validation issues, `refactors-replace` if it rewrote rather than added, `review-fix-all-scope` if "fix all" was scoped to all severities). Record those lesson IDs in the progress session's `lessons_applied` array. Use `[]` if no lessons were cited.

## Process Reflection

Write the process reflection to `handoffs/process-reflection-documentation.md` per `documentation/review.md`'s Step 7. Focus on friction encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path (`.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md`)
- The final task status (`passed` or `failed`)
- Top-level index updates (`current_phase`, `next_task`)
- The commit message
- Whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation, no for clean APPROVE)
