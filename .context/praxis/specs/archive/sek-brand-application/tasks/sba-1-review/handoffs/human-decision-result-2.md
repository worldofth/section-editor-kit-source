# Human Decision Result — Phase 1 re-review (sek-brand-application)

step: human-decision
iteration: 2
date: 2026-07-09
review_report: ../../../reviews/phase-1-re-review.md
review_handoff: review-result-2.md

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all residuals.**

The human's instruction: "lets make those new fixes". Scope is the re-review's three residual undispositioned forms (H1 class, graded Medium):

1. `wce-global-sections-edit-form` — PHP-emit/JS-read DOM-id pair (`AdminPages.php:401` echo ↔ `global-sections-edit.js:4` getElementById); row it and fold it into the relevant atomic-change group alongside its already-rowed form siblings.
2. `__wcePreviewCleanup` / `wceWindow` / `WceWindow` — production JS-internal window augmentation in `src/preview/preview.ts`; row(s) with appropriate boundary classification.
3. `wce_env_path` — e2e mu-plugin PHP local; row with appropriate assignment.

Plus: re-run the full inventory-independent distinct-token enumeration (not family-seeded sub-sweeps) to confirm the ledger is dry after these additions, and update the Task assignment summary counts, Sweep Record, and frontmatter changelog accordingly.

**OPEN rows sub-gate:** none.

## Decision 2: Lessons

No lesson recommendations in the re-review — proceeding.

## Decision 3: Template Catalogue

No template recommendations in the re-review — proceeding.

## Routing

Decision 1 is REQUEST_CHANGES → review-fix runs again (iteration 2) scoped to the three additive rows + full-enumeration dry-sweep confirmation.

next_step: review-fix
