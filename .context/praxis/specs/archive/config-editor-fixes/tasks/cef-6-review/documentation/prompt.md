# Documentation: cef-6-review — Phase 6 review

You are the documentation step in the cef-6-review pipeline. The review step produced a report, the human-decision step recorded verdicts, and (if Decision 1 was REQUEST_CHANGES or any catalogue change was approved) the review-fix step applied remediation. Your job is to write a progress session, update task status, evaluate diagrams, craft a commit message, and write a process reflection.

## Authoritative Methodology

Follow `.claude/templates/documentation/review.md` for the full review-task documentation methodology. This file is a thin phase-6-review adaptation pointing at the specific handoffs and noting phase-6-specific concerns.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands.

## Context

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-6-review`
- `task_title`: "Phase 6 review — Two-tab field editor UX"
- `task_complexity`: `1hr`
- `review_handoff`: `handoffs/review-result-{N}.md` (latest iteration)
- `human_decision_handoff`: `handoffs/human-decision-result-{N}.md`
- `review_fix_handoff`: `handoffs/review-fix-result-{N}.md` (may be absent if Decision 1 was APPROVE and no catalogue changes were approved)
- `task_status_intent`: from orchestrator
- `last_session`: from progress index
- `review_type`: `phase-review`
- `phase_number`: 6
- `lessons_applied`: from review-fix handoff if present
- `diagrams`: `[]` for the cef-6-review task itself. Phase 6 implementation tasks did not register diagrams, but if review-fix modified code that affects any existing architecture diagram, Step 4 of `documentation/review.md` still applies.

## Phase-6-Specific Session Notes

The session should record:

- The review's recommendation (APPROVE / REQUEST_CHANGES / BLOCK) and the human's decisions on all three gates
- If review-fix ran: a summary of code, lesson, and template changes applied
- Phase 6 completion status: with this review passing, Phase 6 is closed and the spec advances to `cef-review-full` (full-spec review)
- Whether any new lesson (candidate: "Implicit grouping beats explicit layout-type fencing") was approved and added to the lesson catalogue
- Whether the review flagged any spec-closure concerns that cef-review-full will need to address — if "Spec Closure Readiness" in the review report was flagged, summarise the unresolved concerns
- The two prescribed lessons (`portal-container-radix`, `premature-abstraction`) outcomes: whether they applied meaningfully, as no-op-after-verification, or surfaced a finding

## Commit Message

Follow the `[cef-6-review]: review - ...` prefix. Example for APPROVE outcome:

```
[cef-6-review]: review - Mark Phase 6 passed, record session-{NNN}

Phase 6 review recommended APPROVE. Human approved across all three
gates (code / lessons / templates). {If review-fix ran: summarise
remediation scope.} Phase 6 closed; spec advances to cef-review-full
for full-spec review.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES that went through review-fix, note the scope of remediation. For BLOCK, replace `review - Mark Phase 6 passed` with `review - BLOCK Phase 6, cef-6-{N} failed`. Keep the first line under 72 chars.

The body should name:
- The review recommendation
- Whether review-fix ran and what it changed (code / lessons / templates)
- Phase 6 closure status and the next task (cef-review-full)
- Any spec-closure concerns flagged for cef-review-full
