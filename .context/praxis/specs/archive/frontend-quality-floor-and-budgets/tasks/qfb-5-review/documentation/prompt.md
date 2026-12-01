# Documentation — qfb-5-review (Phase 5 review)

You are the documentation step for the Phase 5 review task. Adapt `.context/praxis/templates/documentation/review.md` — **read it in full at runtime and follow its steps verbatim.** This is a review-task documentation step (its inputs are the review, human-decision, and optional review-fix handoffs), NOT an implementation-task step — do not reach for `standard.md`/`deviation.md`. This prompt names the task-specific bindings only.

## Task facts

- `spec_path`: `.context/praxis/specs/frontend-quality-floor-and-budgets`
- `task_id`: `qfb-5-review`
- `task_title`: Phase 5 review
- `review_type`: `phase-review`; `phase_number`: 5
- Prior handoffs: `handoffs/review-result.md` (the report → `reviews/phase-5-review.md`), `handoffs/human-decision-result.md`, and `handoffs/review-fix-result.md` if REQUEST_CHANGES ran (absent/null on APPROVE).
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.
- `diagrams`: `[]` on the review task itself. If review-fix touched `design/SKILL.md`'s Phase 3 wiring, evaluate `architecture/frontend-quality-floor-flow.md` (shared root `.context/praxis/diagrams/`) for the pre-read node; otherwise no diagram action.

## Phase-boundary bookkeeping

On a passing outcome this is the step that advances the phase boundary. Update `tasks/index.yaml`: set `qfb-5-review` status per `task_status_intent`; advance top-level `current_phase` to 5 if not already there; recompute `next_task`. With Phase 5 complete, the next pending task whose dependencies are all `passed` is **`qfb-6-1`** (its dependency `qfb-5-review` becomes `passed`) — write that as `next_task` (or `null` only if no eligible task remains). Confirm all Phase 5 tasks (qfb-5-1, qfb-5-review) are now `passed` and note phase completion in your output.

## Session content

Write the session with the review-specific sections `review.md` prescribes (Summary / Review findings by severity with fixed-deferred-skipped disposition / Human decisions across the three gates / Remediation applied if review-fix ran / Deferrals / Follow-on tasks / Lessons applied / Validation). Capture Appendix A (Behavioural-Evidence Reconciliation) 's verdict in the session prose. Sweep for open coordination notes (`rg -n 'COORDINATION-NOTE \(open\)' progress tasks`) and record their disposition. Write the session `.md` first, then register it in `progress/index.yaml` (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran).

Do NOT run `git add/commit` — craft the commit message into the handoff's `commit_message` field using `review.md`'s `[qfb-5-review]: chore - Mark Phase 5 review {passed|failed}, record session-NNN` format (use your actual model name in the Co-Authored-By line). Write your process reflection to `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
