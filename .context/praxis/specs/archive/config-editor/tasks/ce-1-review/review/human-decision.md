# Human Decision: Phase 1 Review

Follow the instructions in `.claude/templates/review/human-decision.md`.

This decision step pauses the pipeline for human review of the Phase 1 code review report at `.claude/specs/config-editor/reviews/phase-1-review.md`.

Present all three decision points sequentially:

1. **Code Findings** — Present findings by severity, ask for APPROVE / REQUEST_CHANGES / BLOCK
2. **Lessons** — Present lesson recommendations, ask for Approve / Modify / Skip per item
3. **Template Catalogue** — Present template recommendations, ask for Approve / Modify / Skip per item

Wait for the human to respond to all three before routing to review-fix (if needed).
