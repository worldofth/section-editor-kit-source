# Documentation — qfb-6-review (Phase 6 review)

You are the documentation step for the Phase 6 review task. Adapt `.context/praxis/templates/documentation/review.md` — **read it in full at runtime and follow its steps verbatim.** This is a review-task documentation step (its inputs are the review, human-decision, and optional review-fix handoffs), NOT an implementation-task step — do not reach for `standard.md`/`deviation.md`. This prompt names the task-specific bindings only.

## Task facts

- `spec_path`: `.context/praxis/specs/frontend-quality-floor-and-budgets`
- `task_id`: `qfb-6-review`
- `task_title`: Phase 6 review
- `review_type`: `phase-review`; `phase_number`: 6
- Prior handoffs: `handoffs/review-result.md` (the report → `reviews/phase-6-review.md`), `handoffs/human-decision-result.md`, and `handoffs/review-fix-result.md` if REQUEST_CHANGES ran (absent/null on APPROVE).
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.
- `diagrams`: `[]` on the review task itself. If review-fix touched `design/SKILL.md`'s feedback-loop section or `brand-proposal.md`, evaluate `architecture/frontend-quality-floor-flow.md` (shared root `.context/praxis/diagrams/`) for the terminal frontend→brand feedback edge; otherwise no diagram action.

## Phase-boundary bookkeeping

On a passing outcome this is the step that advances the phase boundary — and Phase 6 is the **last implementation phase** before the phase-999 closure phase. Update `tasks/index.yaml`: set `qfb-6-review` status per `task_status_intent`; advance top-level `current_phase` to 6 if not already there; recompute `next_task`. With Phase 6 complete, the next pending task whose dependencies are all `passed` is **`qfb-review-full`** (the phase-999 full-spec review — its dependencies are the six phase reviews qfb-1-review … qfb-6-review, all now `passed`) — write that as `next_task` (or `null` only if no eligible task remains). Confirm all Phase 6 tasks (qfb-6-1, qfb-6-review) are now `passed` and note phase completion in your output.

## Session content

Write the session with the review-specific sections `review.md` prescribes (Summary / Review findings by severity with fixed-deferred-skipped disposition / Human decisions across the three gates / Remediation applied if review-fix ran / Deferrals / Follow-on tasks / Lessons applied / Validation). Capture **both** appendix verdicts in the session prose: Appendix A (Behavioural-Evidence Reconciliation) and Appendix B (Frontend→Brand Authority-Boundary Reconfirmation) — Appendix B is the discharge of the spec's "Before Phase 6 — reconfirm the frontend→brand authority boundary" review trigger, so record that the trigger was reconfirmed (or, if BLOCK, that it was not). Record any inherited-open AVL rows the review flagged for qfb-review-full (A1–A3, A5, and A6's full close are expected to remain `Pending` at spec close because this spec authors infrastructure exercised by downstream design sessions, not a live fan-out). Sweep for open coordination notes (`rg -n 'COORDINATION-NOTE \(open\)' progress tasks`) and record their disposition. Write the session `.md` first, then register it in `progress/index.yaml` (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran).

Do NOT run `git add/commit` — craft the commit message into the handoff's `commit_message` field using `review.md`'s `[qfb-6-review]: chore - Mark Phase 6 review {passed|failed}, record session-NNN` format (use your actual model name in the Co-Authored-By line). Write your process reflection to `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
