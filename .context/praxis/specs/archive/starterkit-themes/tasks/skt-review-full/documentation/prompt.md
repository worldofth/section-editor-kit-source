# Documentation — skt-review-full (Full-spec review)

You are the documentation step for the closure full-spec review task. Adapt `.context/praxis/templates/documentation/review.md` — **read it in full at runtime and follow its steps verbatim.** This is a review-task documentation step (its inputs are the review, human-decision, and optional review-fix handoffs), NOT an implementation-task step — do not reach for `standard.md`/`deviation.md`. This prompt names the task-specific bindings only. Working directory: `/data/projects/wp-component-editor/`.

## Task facts

- `spec_path`: `.context/praxis/specs/starterkit-themes`
- `task_id`: `skt-review-full`
- `task_title`: Full-spec review
- `review_type`: `full-spec-review`; no `phase_number` (holistic across all phases)
- Prior handoffs: `handoffs/review-result.md` (the report -> `reviews/full-spec-review.md`), `handoffs/human-decision-result.md`, and `handoffs/review-fix-result.md` if REQUEST_CHANGES ran (absent/null on APPROVE).
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.

## Phase-boundary bookkeeping (this is the boundary-crossing step)

On a passing outcome this is the step that crosses the phase-8 -> phase-999 boundary. Update `tasks/index.yaml`: set `skt-review-full` status per `task_status_intent`; advance top-level `current_phase` from `8` to `999` (`skt-review-full` is the FIRST phase-999 task — the index sits at `current_phase: 8` until this passing review crosses the boundary; if you find it still at 8, this is the step that advances it); recompute `next_task`. With `skt-review-full` passed, the next pending task whose dependencies are all `passed` is **`skt-final`** (its only dependency is `skt-review-full`) — write that as `next_task` (or `null` only if BLOCK/unresolved leaves no eligible task). On BLOCK or unresolved REQUEST_CHANGES, mark the task `failed`, leave `current_phase` untouched, and set `next_task` to the retry per the priority order.

## No diagram flip — this spec authored no prescriptive diagram

This spec authored NO prescriptive diagram; `skt-review-full`'s `diagrams` array is empty and the spec's tasks touched only pre-existing SHARED diagrams (`architecture/overall-architecture.md`, `architecture/wordpress-integration-bridge.md`, `architecture/field-type-coverage.md`, `preview/*`). There is therefore NO `prescriptive -> implemented` status flip to perform at closure. Record the skip in the documentation-result "Diagram evaluation" block ("Skipped — this spec authored no prescriptive diagram; the closure carries no status-flip mechanic"). The one conditional exception: if the review report recorded that review-fix-worthy code drift left one of those shared diagrams materially inaccurate AND review-fix corrected the underlying code, follow `review.md` Step 5 to flag that specific diagram `outdated` — otherwise no diagram action.

## Session content

Write the session with the review-specific sections `review.md` prescribes (Summary / Review findings by severity with fixed-deferred-skipped disposition / Human decisions across the three gates / Remediation applied if review-fix ran / Deferrals / Follow-on tasks / Lessons applied / Validation). This is the closure session, so also:

- **Reproduce the Appendix C Acceptance-Criteria table and the Appendix F AVL disposition as tables** in the session prose — they are the closure record. Record plainly that the AVL closes with **all nine rows A1-A9 Confirmed** on genuine live/test evidence (validated live across Phases 2/3/5/6/8), so a future reader of the progress trail sees the spec closed with every assumption resolved, not deferred.
- **Record the green-gate closure evidence** the review captured (`make test` for BOTH PHPUnit suites, `type-check`, `lint`, `test`, `build:free`, `build:premium`, `lint:config` at HEAD) in the Validation section — this spec shipped substantial runtime code, so these are real results, not N/A. If the review deferred any gate because the Docker stack was unreachable at review time, record that plainly.
- **Record the live-deployment standing verdict** (Appendix E) and how the human-decision step resolved the Closure-Phase Live-Regression sidebar — whether the human ran a fresh agent-browser spot-check on the two standing sites, waived it as covered by the skt-8-2/8-3 evaluator evidence, or blocked pending live verification. This resolution is part of the closure audit trail.
- **Record the deviation disposition** the review observed (`meta.deviation_tracking.current_count: 0`, every recorded deviation `budget_counted: false`) and the review's judgement on whether that uncounted classification was honest or masked any real scope drift. Record the review's RECONCILED deviating-task count (the actual set of tasks with non-empty `deviations:` arrays), not the stale `tasks_with_deviations` meta list of eight, and note whether the review flagged the meta-counter drift as a bookkeeping finding.
- **Sweep for open coordination notes** (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/starterkit-themes/progress .context/praxis/specs/starterkit-themes/tasks`) and record their disposition at closure — including whether the skt-6.5-6 deferred `callout.yaml` `description:` stale-narration note was closed or carried forward.
- Note explicitly that this is the terminal review of the spec and that `next_task` now points at `skt-final`, the mechanical closure task.

Write the session `.md` first, then register it in `progress/index.yaml` (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran). Increment `total_sessions` and update `last_session`.

## Commit, reflection, output

Do NOT run `git add/commit` — craft the commit message into the handoff's `commit_message` field using `review.md`'s format. Since this is a full-spec (not phase) review, use `[skt-review-full]: chore - Mark full-spec review {passed|failed}, record session-NNN` (adapt the "Mark Phase N review" phrasing to "full-spec review"); use your actual model name in the Co-Authored-By line (this follows `documentation/review.md`'s convention for review tasks — it intentionally differs from the standard implementation-task documentation step, which leaves the `{orchestrator will substitute}` placeholder; the divergence is template-correct, not an inconsistency to reconcile); keep the first line under 72 characters. The commit body should name the closure outcome, the AVL disposition (all A1-A9 Confirmed), the two standing live deployments, and the advance of `next_task` to `skt-final`. Write your process reflection to `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Because this is a closure review, recommend a re-review only if a non-trivial REQUEST_CHANGES remediation landed.
