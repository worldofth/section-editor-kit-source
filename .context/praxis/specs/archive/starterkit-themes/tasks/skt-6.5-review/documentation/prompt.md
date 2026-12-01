# Documentation — skt-6.5-review: Phase 6.5 review

You are the documentation step of a review task. Follow
`.context/praxis/templates/documentation/review.md` in full. This prompt supplies task-specific
context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-6.5-review`. Task title: "Phase
6.5 review — teaching-voice header comments". `review_type`: `phase-review`. `phase_number`: `6.5`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the
outcome. You do NOT modify source/deliverables, re-run gates, revisit findings, or run any
state-changing git command — the orchestrator commits.

Follow the review template's Steps 1–7: read the prior handoffs; write the progress session
(`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict,
findings by severity with fixed/deferred/skipped disposition, the human's three-gate decisions,
remediation applied, and validation results; update the progress index; update this task's status per
`task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved →
`failed`); advance the top-level `current_phase` to 6.5 and set `next_task`; craft the commit message;
write the process reflection.

Task-specific handling:

1. **Phase-boundary review, not a spec-designated trigger.** Phase 6.5 was inserted after the Phase 6
   review as a voice-quality follow-on; the spec's Review Triggers name "after Phase 3" and "after
   Phase 6", not 6.5. Record that this is a routine phase-boundary gate. The next spec-designated
   trigger is the full-spec review at close (`skt-review-full`).

2. **Assumption Validation Log — no new row closes this phase.** `spec.md` has an Assumption Validation
   Log — preflight `rg -n 'Assumption Validation Log' spec.md`, then walk it. **A6** ("terse header
   comments stay accurate without a checker") was **Confirmed** at the Phase 6 review; Phase 6.5 does
   NOT re-open it and closes no new row. Record the explicit disposition per the review template: A6
   stays Confirmed; Phase 6.5 is a voice-quality refinement layered on the already-confirmed accuracy —
   the comments now teach in an end-user voice as well as being accurate, and the convention doc now
   guards voice as well as accuracy. You MAY note in the A6 Outcome/notes that the phase re-verified A6
   held (accuracy was not regressed by the rewrite) without changing its status. State the "no row
   closes this phase" disposition explicitly rather than leaving rows silently unchanged; do not flip
   any row. After any narrated row edit run `git diff -- spec.md` to confirm it landed.

3. **Deviation tracking.** Phase 6.5 is a low-deviation phase (voice rewrites applying a settled
   razor). Reflect the review's deviation-budget audit: confirm the `deviation_tracking` block is
   accurate against the Phase 6.5 task handoffs (most deviations here are `budget_counted: false`
   phrasing/keep-vs-cut latitude). Do not re-open or re-classify deviations — record the review's
   disposition.

4. **Open coordination notes.** Reflect the review's dispositions of any `COORDINATION-NOTE (open)`
   markers swept across Phase 6 / 6.5; carry still-open notes forward so Phase 7 / the full-spec review
   inherits them.

5. **`current_phase` advance and `next_task`.** This step advances `current_phase` to 6.5. Recompute
   `next_task` per the priority order (retry candidates → next pending by phase with satisfied
   dependencies). After a clean Phase 6.5 review, the next pending task is `skt-7-1` (Phase 7, the
   optional demo-content importer; dependencies `[skt-4-3, skt-5-6, skt-6-5]` — all passed). Note that
   Phase 7 is optional per the spec/plan; do not skip it silently, but flag that it is optional so the
   human can decide whether to proceed to Phase 7 or move toward closure.

Commit type: `chore` per the review documentation template (`[skt-6.5-review]: chore - Mark Phase 6.5
review {passed|failed}, record session-NNN`). Use your actual model name in the `Co-Authored-By` line.
First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a
re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
