# Documentation — ms-3-review (Phase 3: Page assembly + routing)

You are the documentation step for the Phase 3 review task. Follow `.context/praxis/templates/documentation/review.md` in full: read the prior handoffs (review, human-decision, and review-fix if it ran), write a review-flavoured progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update the review task's status and the top-level index fields, evaluate diagrams if review-fix touched code, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-3-review`. **Review type**: `phase-review`. **Phase number**: `3`.
- **`task_status_intent`**: honour what the orchestrator passes — `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: this is the phase boundary — advancing `current_phase` to 4 (and `next_task` to the first eligible Phase-4 task, `ms-4-1`) happens here when the review passes. Recompute `next_task` per the priority order in the template (retry candidates first, then next pending whose dependencies are all `passed`). Note ms-4-1 `requires_human_review: true` and `default_model: opus`.
- **AVL**: Phase 3 exercised no A1–A6 assumption to closure, but it is the first phase to land substantial real page copy, so it accrues running evidence toward A3 (the widened banned-word gate's over-trigger risk) — its closure is the Phase-4 editorial pass, not here. Confirm the ms-3-* documentation steps recorded A3 evidence as running context and did not prematurely flip A3 to Confirmed. If the review or review-fix produced evidence touching a row, record it. A row whose evidence landed but still reads `Pending` with empty cells should have been a review finding — note its disposition.
- **Coordination notes**: if the review dispositioned any open coordination note (e.g. the ms-3-3 how-it-works article-links assumption reconciliation, or a deferral to Phase 4/6/7), record the closure and confirm the source token was flipped in place.
- **Diagrams**: none associated with this phase (`diagrams: []`) unless review-fix touched architectural code — skip otherwise. (If review-fix materially changed an integration point the plan's "Dependencies & Integration Points" names — the article-hide flag, the `urls.ts` threading surface — note it rather than editing a diagram.)
- **Commit type**: `chore` per the review-doc convention — `[ms-3-review]: chore - Mark Phase 3 review <passed|failed>, record session-NNN`. Use your actual model name in the `Co-Authored-By` line per the review-doc template.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
