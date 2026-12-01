# Review Fix: Phase 3

Remediate findings from the Phase 3 review report. Follow the full procedure defined in `.claude/templates/review/review-fix.md`.

The review report is at `.claude/specs/config-editor/reviews/phase-3-review.md`. The spec is at `.claude/specs/config-editor`.

## Phase Context

Phase 3 contains a single implementation task (ce-3-1: author section meta-config YAML). Fixes are likely to be contained to:
- `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — the meta-config YAML (field definitions, showWhen conditions, type-specific options)
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — meta-config loading in renderEditPage()

Given the meta-config's size (32+ field types with options), review findings are most likely to be:
- Missing field types or type-specific options
- Incorrect showWhen conditions (wrong field handle or value)
- Handle naming inconsistencies
- Schema properties not represented in the meta-config

Read the review report, present findings to the human for scoping, then execute the approved remediation path (inline fix, task creation, or sub-phase creation).
