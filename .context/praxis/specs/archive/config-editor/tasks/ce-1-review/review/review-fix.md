# Review Fix: Phase 1

Follow the instructions in `.claude/templates/review/review-fix.md` with these parameters:

- `{{review_report_path}}`: `.claude/specs/config-editor/reviews/phase-1-review.md`
- `{{spec_name}}`: config-editor
- `{{spec_path}}`: `.claude/specs/config-editor`

This step runs only if the human chose REQUEST_CHANGES in the decision step. Read the review report, present findings for scoping, then execute remediation (inline fixes or task creation) based on the human's decisions.
