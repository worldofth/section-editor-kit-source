# Human Decision: cef-3-review — Phase 3 audit findings

Captured: 2026-04-16

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES**

Apply all three findings.md edits:
- M1 fix — split SD-2 into SD-2a (dissolves with DL-4 fix) and SD-2b (independent serialiser edge case for genuinely-empty arrays)
- L1 fix — add the working-tree cleanliness assertion to the Method section
- L2 fix — add a "Phase 4 implication" sentence to DL-3 weighting the missing-hidden.yaml cause vs the transformer-case cause

Rationale: cleaner Phase 4 task list before `/create-tasks` runs. Worth the ~15 min of edit work to avoid generating a redundant SD-2-related task and to give the DL-3 task author a clearer scoping signal.

Additional human note (related to L2 / DL-3): the value of a hidden field is only meaningful if its value can be set during the config-edit flow — during content edit it is not visible or editable. This nuance should be surfaced in DL-3's Phase 4 implication or folded in when `/create-tasks` runs for Phase 4.

## Decision 2: Lessons

**Verdict: Skip all**

- Skip the optional enhancement (adding cef-3-1 as a positive worked example to `out-of-scope-validation.md` detail file).

No new lessons, no weight adjustments, no detail-file edits.

## Decision 3: Template Catalogue

**Verdict: Approve all**

- T1: Approve — create `templates/generator/audit.md` (or `document.md`) for single-markdown-deliverable tasks
- T2: Approve — create `templates/generator/audit-procedure-template.md` with repository-specific paths included (e.g. `site/web/app/plugins/wp-component-editor/configs/field-types/`)
- T3: Approve — add the `git status` + `git diff <fixture>` scope-containment sub-section to `templates/evaluator/prompt.md` Phase 3

## Routing

- Decision 1 = REQUEST_CHANGES → review-fix step runs to apply M1/L1/L2 edits in findings.md
- Decision 2 = Skip → review-fix takes no lesson action
- Decision 3 = Approve all → review-fix creates the two new template files (T1, T2) and edits the evaluator template (T3)

After review-fix: re-review is recommended per the human-decision template, but for a document-only Phase 3 with three small fixes the human may opt to skip re-review and proceed directly to documentation.
