# Documentation — skt-2-review: Phase 2 review

You are the documentation step of a review task. Follow `.context/praxis/templates/documentation/review.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-2-review`. Task title: "Phase 2 review — runtime Google Maps key". `review_type`: `phase-review`. `phase_number`: `2`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the outcome. You do NOT modify source, re-run tests, revisit findings, or run any state-changing git command — the orchestrator commits.

Follow the review template's Steps 1–7: read the prior handoffs; write the progress session (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict, findings by severity with fixed/deferred/skipped disposition, the human's three-gate decisions, remediation applied, and validation results; update the progress index; update this task's status per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`); advance the top-level `current_phase` to 2 and set `next_task` (the next pending task with satisfied dependencies — after a clean Phase 2 review that is `skt-3-1`); evaluate diagrams if review-fix touched architectural code; craft the commit message; write the process reflection.

Task-specific handling:

1. **Open coordination notes.** The Phase 2 review sweeps for `COORDINATION-NOTE (open)` markers — in particular the skt-2-1 → skt-2-2 note carrying the `data-cms` key contract. If the review dispositioned it (it should be closed once skt-2-2 consumed the emitted keys), reflect the closure in the session per the review handoff — do not invent closures.

2. **Assumption Validation Log.** `spec.md` has an Assumption Validation Log. Phase 2 resolves **A7** ("The Maps key can be moved to a runtime global fed by an editable setting"). If the review's evidence confirms the full channel (editable setting → emit → runtime read → browser-verified pickup + unset placeholder), record A7 as `Confirmed` (Validated When: Phase 2; Method: browser check on the free site). If the review found the channel incomplete or the browser evidence partial, record the honest status. Do not overclaim beyond the review's evidence.

3. **`current_phase` advance.** Phase boundaries are crossed when the phase review passes — this is the step that advances `current_phase` to 2 for the completed phase. Recompute `next_task` per the priority order (retry candidates → blocked → next pending by phase). After a clean Phase 2 review with no Phase 3 work yet authored, `next_task` is `skt-3-1`.

Commit type: `chore` per the review documentation template (`[skt-2-review]: chore - Mark Phase 2 review {passed|failed}, record session-NNN`). Use your actual model name in the `Co-Authored-By` line. First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
