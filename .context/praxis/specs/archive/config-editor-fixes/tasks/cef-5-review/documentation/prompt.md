# Documentation: cef-5-review — Phase 5 review

You are the documentation step in the cef-5-review pipeline. The review step produced a report, the human-decision step recorded verdicts, and (if Decision 1 was REQUEST_CHANGES or any catalogue change was approved) the review-fix step applied remediation. Your job is to write a progress session, update task status, evaluate diagrams, craft a commit message, and write a process reflection.

## Authoritative Methodology

Follow `.claude/templates/documentation/review.md` for the full review-task documentation methodology. This file is a thin phase-5-review adaptation pointing at the specific handoffs and noting phase-5-specific concerns.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands.

## Context

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-5-review`
- `task_title`: "Phase 5 review — Inline nested-section editor UI"
- `task_complexity`: `1hr`
- `review_handoff`: `handoffs/review-result-{N}.md` (latest iteration)
- `human_decision_handoff`: `handoffs/human-decision-result-{N}.md`
- `review_fix_handoff`: `handoffs/review-fix-result-{N}.md` (may be absent if Decision 1 was APPROVE and no catalogue changes were approved)
- `task_status_intent`: from orchestrator
- `last_session`: from progress index
- `review_type`: `phase-review`
- `phase_number`: 5
- `lessons_applied`: from review-fix handoff if present
- `diagrams`: `[]` for the cef-5-review task itself. cef-5-2 had `[architecture/recursive-nesting.md]` — if review-fix modified code affecting recursive nesting, that diagram may need re-evaluation. Step 4 still applies if review-fix touched code.

## Phase-5-Specific Session Notes

The session should record:

- The review's recommendation (APPROVE / REQUEST_CHANGES / BLOCK) and the human's decisions on all three gates
- If review-fix ran: a summary of code, lesson, and template changes applied
- Phase 5 completion status: with this review passing, Phase 5 is closed and Phase 6 is unblocked pending `/create-next-task`
- Whether the near-certain template-catalogue finding (add-field-type-yaml.md default-rule update) was scoped into review-fix or deferred

## Commit Message

Follow `[cef-5-review]: review - ...` prefix. Example:

```
[cef-5-review]: review - Mark Phase 5 passed, record session-{NNN}

[One-paragraph summary of the review outcome, including the human's
three decisions and any review-fix changes applied]

Co-Authored-By: {model name} <noreply@anthropic.com>
```

The body should name:
- The review recommendation
- Whether review-fix ran and what it changed (code / lessons / templates)
- Phase 5 closure status and Phase 6 unblocked state
