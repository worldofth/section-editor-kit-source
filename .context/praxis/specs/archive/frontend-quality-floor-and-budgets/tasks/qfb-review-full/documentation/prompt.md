# Documentation — qfb-review-full (Full-spec review)

You are the documentation step for the closure full-spec review task. Adapt `.context/praxis/templates/documentation/review.md` — **read it in full at runtime and follow its steps verbatim.** This is a review-task documentation step (its inputs are the review, human-decision, and optional review-fix handoffs), NOT an implementation-task step — do not reach for `standard.md`/`deviation.md`. This prompt names the task-specific bindings only. Working directory: `/data/projects/wp-component-editor/`.

## Task facts

- `spec_path`: `.context/praxis/specs/frontend-quality-floor-and-budgets`
- `task_id`: `qfb-review-full`
- `task_title`: Full-spec review
- `review_type`: `full-spec-review`; no `phase_number` (holistic across all phases)
- Prior handoffs: `handoffs/review-result.md` (the report -> `reviews/full-spec-review.md`), `handoffs/human-decision-result.md`, and `handoffs/review-fix-result.md` if REQUEST_CHANGES ran (absent/null on APPROVE).
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.

## Phase-boundary bookkeeping (this is the boundary-crossing step)

On a passing outcome this is the step that crosses the phase-6 -> phase-999 boundary. Update `tasks/index.yaml`: set `qfb-review-full` status per `task_status_intent`; advance top-level `current_phase` from `6` to `999` (qfb-review-full is the FIRST phase-999 task — the index sits at `current_phase: 6` until this passing review crosses the boundary; if you find it still at 6, this is the step that advances it); recompute `next_task`. With qfb-review-full passed, the next pending task whose dependencies are all `passed` is **`qfb-final`** (its dependency is qfb-review-full) — write that as `next_task` (or `null` only if BLOCK/unresolved leaves no eligible task). On BLOCK or unresolved REQUEST_CHANGES, mark the task `failed`, leave `current_phase` and the diagram flip untouched, and set `next_task` to the retry per the priority order.

## Diagram status flip — this step OWNS it

The spec authored the prescriptive diagram `architecture/frontend-quality-floor-flow.md` (resolve via the SHARED diagrams root `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md`; a spec-local mirror also exists under the spec's `architecture/`). The project-plan assigns the `prescriptive -> implemented` flip to this full-spec review at close, and the documentation step performs it — but ONLY when the review-result confirmed the diagram accurately depicts the shipped flow AND the outcome is APPROVE / successful REQUEST_CHANGES. Read the review report's diagram-flip warrant:

- If the warrant is "accurate, flip warranted" and the outcome is passing: invoke `/mermaid-diagram update-status .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md implemented "qfb-review-full closure: contract->floor->budget->motion->pre-read->feedback flow shipped and reviewed"`. If a spec-local mirror exists, flip it too (or note it mirrors the shared root).
- If the review withheld the warrant (diagram inaccurate) or the outcome is BLOCK: do NOT flip; record why in the documentation-result "Diagram evaluation" block, and note that the flip is deferred until a review-fix corrects the diagram.

Also note the parent `architecture/frontend-framework-flow.md` disposition the review recorded (likely no edit needed).

## Session content

Write the session with the review-specific sections `review.md` prescribes (Summary / Review findings by severity with fixed-deferred-skipped disposition / Human decisions across the three gates / Remediation applied if review-fix ran / Deferrals / Follow-on tasks / Lessons applied / Validation). This is the closure session, so also:

- **Reproduce the Appendix C Acceptance-Criteria table and the Appendix E AVL disposition as tables** in the session prose — they are the closure record. Record plainly that the AVL closes with **A4 Confirmed and A1/A2/A3/A5/A6 Pending by design** (deferred to the first real design-session fan-out), so a future reader of the progress trail sees the spec closed with five assumptions deliberately open, not overlooked.
- **Record the green-gate closure evidence** the review captured (type-check / lint / test / build at HEAD) in the Validation section — this spec shipped runtime code, so these are real results, not N/A.
- **Record the diagram-flip outcome** (flipped to `implemented`, or withheld with reason).
- **Record the deviation-budget overrun** the review observed (current_count 10 vs expected 3-4) and its disposition (legitimate in-scope discoveries vs any flagged scope drift).
- **Sweep for open coordination notes** (`rg -n 'COORDINATION-NOTE \(open\)' progress tasks`) and record their disposition at closure.
- Note explicitly that this is the terminal review of the spec and that `next_task` now points at `qfb-final`, the mechanical closure task.

Write the session `.md` first, then register it in `progress/index.yaml` (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran). Increment `total_sessions` and update `last_session`.

## Commit, reflection, output

Do NOT run `git add/commit` — craft the commit message into the handoff's `commit_message` field using `review.md`'s format. Since this is a full-spec (not phase) review, use `[qfb-review-full]: chore - Mark full-spec review {passed|failed}, record session-NNN` (adapt the "Mark Phase N review" phrasing to "full-spec review"); use your actual model name in the Co-Authored-By line; keep the first line under 72 characters. The commit body should name the closure outcome, the AVL disposition (A4 Confirmed, A1/A2/A3/A5/A6 Pending-by-design), the diagram flip, and the advance of `next_task` to `qfb-final`. Write your process reflection to `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Because this is a closure review, recommend a re-review only if a non-trivial REQUEST_CHANGES remediation landed.
