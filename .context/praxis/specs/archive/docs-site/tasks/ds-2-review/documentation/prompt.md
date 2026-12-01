# Documentation — ds-2-review: Phase 2 review

You are the documentation step of a review task. Follow `.context/praxis/templates/documentation/review.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-2-review`. Task title: "Phase 2 review (IA + navigation shell)". `review_type`: `phase-review`. `phase_number`: `2`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the outcome. You do NOT modify source, re-run tests, revisit findings, or run any state-changing git command — the orchestrator commits.

Follow the review template's steps: read the prior handoffs; write the progress session (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict, findings by severity with fixed/deferred/skipped disposition, the human's three-gate decisions, remediation applied, and validation results; update the progress index; update this task's status per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`); advance the top-level `current_phase` to 2 and set `next_task` (the next pending task with satisfied dependencies — after a clean Phase 2 review that is `ds-3-1`); evaluate diagrams if review-fix touched architectural code; craft the commit message; write the process reflection.

Task-specific handling:

1. **Open coordination notes.** Sweep for `COORDINATION-NOTE (open)` markers across the spec's progress sessions. If the review dispositioned any, reflect the closure/re-carry in the session per the review handoff — do not invent closures.

2. **Assumption Validation Log.** Phase 2 exercises no `spec.md` Assumption Validation Log row (A1–A5 are Phase 1 / Phase 3 concerns; A3's live-Netlify-build confirmation and A1/A2/A4 remain as Phase 1 / later phases left them). Do not edit the log unless the review explicitly recorded a disposition change.

3. **Path-convention record.** ds-2-1 set the canonical docs page tree that the content phases inherit. If the review confirmed or flagged the tree's coherence, reflect that in the session so ds-5-1 … ds-9-1 have a clear record of the paths they build on.

4. **`current_phase` advance.** Phase boundaries are crossed when the phase review passes — this is the step that advances `current_phase` to 2. Recompute `next_task` per the priority order (retry candidates → next pending with satisfied deps); after a clean Phase 2 review that is `ds-3-1`.

Commit type: `chore` per the review documentation template (`[ds-2-review]: chore - Mark Phase 2 review {passed|failed}, record session-NNN`). Use your actual model name in the `Co-Authored-By` line. First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
