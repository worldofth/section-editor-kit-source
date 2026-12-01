# Documentation Prompt: disc-1-review

You are the documentation step for the Phase 1 review of the discovery-framework spec. The review step produced a review report, the human-decision step recorded the human's verdict, and (if REQUEST_CHANGES was chosen) the review-fix step applied remediation. Your job is to record the review outcome, update task and progress indexes, craft a commit message, write a process reflection, and report your results.

Follow the canonical review documentation template at `.context/praxis/templates/documentation/review.md` for the full procedure. The items below are the Phase-1-specific values and callouts that the canonical template expects to receive as context.

## Context values

The orchestrator provides:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-1-review`
- `task_title`: Phase 1 review
- `task_complexity`: 1hr
- `review_handoff`: path to the review step's handoff artifact (review-result.md)
- `human_decision_handoff`: path to the human-decision step's handoff artifact (human-decision-result.md)
- `review_fix_handoff`: path to the review-fix handoff if that step ran; null or absent for the APPROVE path
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: the current last session number
- `review_type`: `phase-review`
- `phase_number`: `1`
- `lessons_applied`: any lessons the review-fix step cited as influencing its approach (the Phase 1 prescribed lesson is `three-layered-portability-discipline`; this phase is also a candidate site for observing whether that lesson should shift weight)

## Phase 1 specifics for the progress session

Keep the session entry grounded in the review-report and human-decision handoffs. Do not paraphrase the report's findings into a lossy summary — state severity counts, which findings were fixed, which were deferred, and which were skipped, with reasons.

Portability discipline is the load-bearing quality of Phase 1. Call it out explicitly in the session entry:

- Whether the portability grep surfaced any hits
- If hits were found and fixed, what categories they fell into (project domain, project tooling, WordPress-specific terms, etc.)
- Whether the `three-layered-portability-discipline` lesson earned a weight signal worth promoting — three independent applications of the three-layer pattern now exist (far-4-1 originally, plus disc-1-1 and disc-1-2), which should inform the lesson-weight discussion in Decision 2 of the human-decision handoff

## Task status and next_task

Update `.context/praxis/specs/discovery-framework/tasks/index.yaml`:

- Set `disc-1-review.status` to `passed` on APPROVE or successful REQUEST_CHANGES; `failed` on BLOCK or unresolved REQUEST_CHANGES
- Update `failure_count` per the template's rules
- Update `current_phase`: disc-1-review is phase 1, so no change on its own, but if all Phase 1 tasks are now complete the orchestrator may advance `current_phase` on the next iteration — follow the template rule (update only if the current task's phase exceeds the stored `current_phase`)
- Compute `next_task`: on pass, the next task is `disc-2-1` (its sole dependency is `disc-1-review` and Phase 2 is pending). On BLOCK or retry-eligible failure, `next_task` is `disc-1-review` itself.

## Commit message

```
[disc-1-review]: review - Phase 1 review of discovery-framework

Review outcome: {APPROVED | REQUEST_CHANGES applied | BLOCKED}. Findings:
{severity breakdown}. Remediation: {summary of review-fix wave(s) if any}.
Lesson and template catalogue decisions: {summary of Decisions 2 and 3}.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt to reflect actual outcome. Keep first line under 72 characters.

## Diagrams

The phase's `diagrams` array is empty. Skip the diagram evaluation step.

## Process reflection

Write `{spec_path}/tasks/disc-1-review/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction during documentation — failed handoff reads, index-edit retries, session-file path friction.

## Output Format

Return results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session number created, the task status set, the commit message drafted, and which lessons and template catalogue updates (if any) were applied.
