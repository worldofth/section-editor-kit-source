# Documentation — ds-4-review: Phase 4 review

You are the documentation step of a review task. Follow `.context/praxis/templates/documentation/review.md`
in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-4-review`. Task title: "Phase 4 review
(screenshot manifest + capture)". `review_type`: `phase-review`. `phase_number`: `4`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the
outcome. You do NOT modify source, re-run tests, revisit findings, or run any state-changing git command —
the orchestrator commits.

Follow the review template's steps: read the prior handoffs; write the progress session (`type: review`
for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict, findings by severity
with fixed/deferred/skipped disposition, the human's three-gate decisions, the Appendix A
Capture-Reproducibility Verification results (manifest parse + record completeness / two-way
reconciliation / determinism evidence / deferred-shot disposition), remediation applied (including any
re-captures), and validation results; update the progress index; update this task's status per
`task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`);
advance the top-level `current_phase` to 4 and set `next_task`; evaluate diagrams if review-fix touched
architectural code; craft the commit message; write the process reflection.

Task-specific handling:

1. **Open coordination notes.** Sweep for `COORDINATION-NOTE (open)` markers across the spec's progress
   sessions. ds-4-2 may have emitted deferred-capture notes; reflect the review's disposition of each
   (accepted as a ds-9-1 top-up carry-forward → keep `(open)` with the review's note; resolved → flip to
   `(closed: ds-4-review)`). Do not invent closures the review did not record.

2. **Assumption Validation Log.** Confirm presence first (`rg -n 'Assumption Validation Log' spec.md` —
   level-3 heading). Phase 4 closes no AVL row — the capture-recipe learning is tracked in spec §How We'll
   Learn, not as a row. **A4** ("Getting-started reproduces against `starterkit-classic`") is owned by
   ds-5-1, not this phase; if the review flagged an A4 overclaim credited to Phase 4, reflect the
   correction, otherwise record "reviewed, no row changes" for the log. Do not edit the log beyond what
   the review recorded.

3. **Manifest + capture-set record.** ds-4-1 set the manifest schema + `consumedBy` convention and ds-4-2
   produced the first capture set; the content phases (ds-5-1, ds-6-1, ds-7-1, ds-8-1) inherit both, and
   ds-9-1 owns any deferred-shot top-up and the final consistency sweep. If the review confirmed or flagged
   their coherence (or dispositioned deferred shots), reflect that in the session so those phases have a
   clear record.

4. **`current_phase` advance + `next_task`.** Phase boundaries are crossed when the phase review passes —
   this step advances `current_phase` to 4. Recompute `next_task` per the priority order (retry candidates
   → next pending task with all dependencies `passed`/`superseded`, by phase then position). After a clean
   Phase 4 review, that is **ds-5-1** (Phase 5's first task; its only dependency ds-2-1 is passed; by phase
   order it precedes ds-6-1 and ds-7-1, which are also newly eligible).

Commit type: `chore` per the review documentation template
(`[ds-4-review]: chore - Mark Phase 4 review {passed|failed}, record session-NNN`). Use your actual model
name in the `Co-Authored-By` line. First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a
re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
