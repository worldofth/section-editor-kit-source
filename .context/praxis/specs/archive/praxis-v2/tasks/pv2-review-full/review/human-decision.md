# Human Decision Step

This is NOT an agent step. The orchestrator pauses for human input.

Read the review report at `.claude/specs/praxis-v2/reviews/full-spec-review.md` and present the findings to the human.

The human reviews the report and chooses one of:

- **APPROVE** — Spec passes review, continue to close the spec
- **REQUEST_CHANGES** — Issues need fixing, proceed to review-fix step
- **BLOCK** — Critical issues, mark relevant task as failed
