# Documentation — ds-3-review: Phase 3 review

You are the documentation step of a review task. Follow `.context/praxis/templates/documentation/review.md`
in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-3-review`. Task title: "Phase 3 review
(field-types reference generator)". `review_type`: `phase-review`. `phase_number`: `3`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the
outcome. You do NOT modify source, re-run tests, revisit findings, or run any state-changing git
command — the orchestrator commits.

Follow the review template's steps: read the prior handoffs; write the progress session (`type: review`
for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict, findings by
severity with fixed/deferred/skipped disposition, the human's three-gate decisions, the Appendix A
Generator-Pipeline Verification results (idempotence / freshness-tripwire / completeness / include-
render), remediation applied, and validation results; update the progress index; update this task's
status per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved
→ `failed`); advance the top-level `current_phase` to 3 and set `next_task`; evaluate diagrams if
review-fix touched architectural code; craft the commit message; write the process reflection.

Task-specific handling:

1. **Open coordination notes.** Sweep for `COORDINATION-NOTE (open)` markers across the spec's progress
   sessions. If the review dispositioned any, reflect the closure/re-carry in the session per the
   review handoff — do not invent closures.

2. **Assumption Validation Log.** Confirm presence first (`rg -n 'Assumption Validation Log' spec.md`
   — level-3 heading). Phase 3 is where **A1** ("Astro integration beats a prebuild script for the
   generator") gets its first real evidence — ds-3-1's documentation step should already have
   dispositioned it. If the review flagged A1 as still Pending/Assumed after clean phase evidence (a
   Medium finding) and review-fix corrected it, reflect the corrected disposition; otherwise confirm
   A1's row matches the review's assessment and record "reviewed" for the rest. The MDX-include-mechanism
   unknown (spec §"What We Don't Know") is settled by ds-3-2 in prose, not via an AVL row — note it as
   settled, not an AVL gap. Do not edit the log beyond what the review recorded.

3. **`_generated` path + include-recipe record.** ds-3-1 set the `_generated` directory path/naming and
   ds-3-2 settled the include mechanism; the content phases (ds-6-1, ds-8-1) inherit both. If the review
   confirmed or flagged their coherence, reflect that in the session so those phases have a clear record.

4. **`current_phase` advance + `next_task`.** Phase boundaries are crossed when the phase review passes —
   this step advances `current_phase` to 3. Recompute `next_task` per the priority order (retry
   candidates → next pending task with all dependencies `passed`/`superseded`, by phase then position).
   After a clean Phase 3 review, that is **ds-4-1** (Phase 4's first task; its only dependency, ds-1-1,
   is passed).

Commit type: `chore` per the review documentation template
(`[ds-3-review]: chore - Mark Phase 3 review {passed|failed}, record session-NNN`). Use your actual
model name in the `Co-Authored-By` line. First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a
re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
