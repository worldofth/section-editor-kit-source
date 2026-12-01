# Human Decision: Phase 2 Review

This step pauses the pipeline for human review. Follow the decision procedure defined in `.claude/templates/review/human-decision.md`.

Present the Phase 2 review report findings across three sequential decision points:

1. **Code Findings** — present findings by severity, get APPROVE / REQUEST_CHANGES / BLOCK
2. **Lessons** — present lesson recommendations, get approve/modify/skip per item
3. **Template Catalogue** — present template recommendations, get approve/modify/skip per item

The review report is at `.claude/specs/config-editor/reviews/phase-2-review.md`.
