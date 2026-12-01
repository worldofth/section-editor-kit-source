# Review Fix: Phase 1

## Context

- `spec_name`: section-selector-enhancement
- `spec_path`: `.claude/specs/section-selector-enhancement`
- `review_report_path`: `.claude/specs/section-selector-enhancement/reviews/phase-1-review.md`

This step only runs if the human chose REQUEST_CHANGES after reading the Phase 1 review report.

---

# Review Fix Template

Read the review report, present findings and lesson recommendations to the human for scoping decisions, then execute approved remediation. Fix findings inline or create tasks for deferred execution. Lesson recommendation changes are always applied inline.

## Process

1. Present all findings organized by severity
2. Get human scoping decisions ("fix all", specific IDs, exclusions)
3. Assess complexity — present rationale for inline vs task creation
4. Execute the approved path (inline fixes or task creation)
5. Apply lesson changes inline regardless of code-fix path
6. If inline: run validation, record progress session, recommend re-review
7. If task creation: create task folders, update task index, narrate

Report context window statistics at the end.
