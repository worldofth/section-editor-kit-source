# Documentation — ms-4-review (Phase 4: Copy conformance + editorial)

You are the documentation step for the Phase 4 review task. Follow `.context/praxis/templates/documentation/review.md` in full: read the prior handoffs (review, human-decision, and review-fix if it ran), write a review-flavoured progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update the review task's status and the top-level index fields, evaluate diagrams if review-fix touched code, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-4-review`. **Review type**: `phase-review`. **Phase number**: `4`.
- **`task_status_intent`**: honour what the orchestrator passes — `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: this is the phase boundary — advancing `current_phase` to 5 (and `next_task` to the first eligible Phase-5 task, `ms-5-1`) happens here when the review passes. Recompute `next_task` per the priority order in the template (retry candidates first, then next pending whose dependencies are all `passed`). Note ms-5-1 depends on ms-3-3 (passed), `requires_human_review: true`, `default_model: opus`.
- **AVL**: assumption **A3** ("the widened banned-word gate does not over-trigger legitimate copy") is ALREADY `Confirmed` at **Phase 3 (ms-3-2)** in the live `spec.md` AVL. Phase 4 does NOT re-close it — ms-4-1's full-site sweep is corroborating evidence. Confirm A3's row still reads `Confirmed` with its `Validated When = Phase 3 (ms-3-2)` provenance intact (not silently overwritten to Phase 4); if the review or review-fix produced evidence touching A3, record it as corroboration. (Phase 4 exercises no A-row to closure.)
- **Coordination notes**: if the review dispositioned any open coordination note (e.g. a deferral of a borderline editorial call to Phase 5/6/7, or a catalogue-promotion of the content-authoring editorial-pass shape), record the closure and confirm the source token was flipped in place.
- **Diagrams**: none associated with this phase (`diagrams: []`) — a copy pass changes no integration point the plan's "Dependencies & Integration Points" names, so skip unless review-fix unexpectedly touched structural code.
- **Commit type**: `chore` per the review-doc convention — `[ms-4-review]: chore - Mark Phase 4 review <passed|failed>, record session-NNN`. Use your actual model name in the `Co-Authored-By` line per the review-doc template.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
