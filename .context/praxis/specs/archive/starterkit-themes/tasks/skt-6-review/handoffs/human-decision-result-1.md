# Human Decision — skt-6-review (Phase 6)

Recorded from the main-thread decision gate on 2026-09-03.

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES — fix all (review-fix-all-scope, every severity including Low).**

Findings to remediate:
- **M1** (Medium) — Flip `spec.md` AVL rows A3 (two-theme parity) and A6 (terse header comments) `Pending → Confirmed`; update their Outcome closing clauses. This review is the designated closure trigger.
- **L1** (Low) — `tasks/index.yaml:34` `deviation_tracking.tasks_with_deviations` is stale (lists only `[skt-3-3, skt-4-1]`); update to reflect every task with a non-empty `deviations` array (adds skt-1-3, skt-2-2, skt-5-1, skt-5-2, skt-6-1), or clarify via rename/comment that the field tracks only budget-counted deviations.
- **L2** (Low) — `spec.md` AVL row A1 evidence cell mislabels "514 assertions free"; correct to "514 tests / 1604 assertions free, 257 tests / 1342 assertions premium".

Routing: review-fix runs (deliverable/tracking-file remediation).

## Decision 2 — Lessons

**Verdict: APPROVE the review's "None" recommendation.** No new lessons, no weight adjustments, no deprecations/merges. No lesson-index edits for review-fix to apply.

## Decision 3 — Template Catalogue

**Verdict: APPROVE both recommendations.**
- **Rec 1** (medium) — Codify a shared classic-theme manual `_sek_data` smoke-test note: (a) value must be `wp_json_encode`d before `update_post_meta` (plugin reads with `json_decode`); (b) each section record needs the full `{id, handle, templatePath, values}` envelope because `render.php` reads `templatePath` directly with no handle→config lookup. Land as a starterkit-themes-local static-context file referenced by the Phase 6/7 section-task generator prompts (Phase 7's importer hits the same envelope).
- **Rec 2** (low) — Add an explicit "rebuild (`npm run build:css`) and commit `public/css/app.css` in the same pass as any new template" checklist line to the build-optional-theme section-task prompt.

Routing: review-fix applies these template-catalogue edits inline.

## Overall routing

Decision 1 REQUEST_CHANGES (fix all) → review-fix step runs, remediating M1/L1/L2 AND applying the two approved Decision-3 template-catalogue edits. Decision 2 approves no lesson changes. After review-fix, proceed to documentation.
