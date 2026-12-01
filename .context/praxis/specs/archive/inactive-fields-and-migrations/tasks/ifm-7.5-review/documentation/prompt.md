# Documentation — ifm-7.5-review

You are the documentation step for the Phase 7.5 review task. Adapt `.context/praxis/templates/documentation/review.md` — the review-pipeline-specific variant. The context fields this step expects are `review_handoff`, `human_decision_handoff`, optional `review_fix_handoff`, and `task_status_intent` (from the orchestrator's routing).

## Your job

- Read every prior handoff for this review task: `handoffs/review-result*.md`, `handoffs/human-decision-result*.md`, `handoffs/review-fix-result*.md` (if review-fix ran), plus process reflections. Pick the LATEST iteration of each as canonical.
- Read the orchestrator-provided `task_status_intent` — which is one of:
  - `APPROVE` → set this review task's status to `passed`, failure_count unchanged.
  - `REQUEST_CHANGES` after successful review-fix → set status to `passed`.
  - `REQUEST_CHANGES` with unresolved findings → set status to `failed` with the unresolved findings as the failure reason.
  - `BLOCK` → set status to `failed`; orchestrator-named most-relevant task ALSO gets `status: failed`.
- Update `tasks/index.yaml` for this review task per the status intent.
- Update Phase 7.5's overall closure: if all six tasks (1, 2, 3, 4, 5, review) closed cleanly, set `current_phase` to `999` and `next_task` to `ifm-review-full`.
- Write a new progress session under `progress/` per the two-step pattern, type `review` or `review-fix`.

## What to capture in the progress session

- Review verdict (APPROVE / REQUEST_CHANGES / BLOCK) with rationale.
- Per-section summary of the review report (Section 1 finding counts; Section 2 lesson recommendations applied; Section 3 template recommendations applied).
- Phase-Specific Analyses appendices verdicts (A, B, C, D).
- If review-fix ran: per-finding remediation status; new findings surfaced (if any).
- Live regression fixture re-verification outcome (Appendix C verdict).
- Deviation budget reconciliation outcome (Appendix D — rate normalised or overflowed).

## Status writes

- `tasks/index.yaml` → this review task's `status: passed | failed`; `failure_count: <count>`; `last_failure_reason: <reason if failed>`.
- `tasks/index.yaml` → if Phase 7.5 closes cleanly: `current_phase: 999`, `next_task: ifm-review-full`.
- `tasks/index.yaml` → `meta.deviation_tracking.current_count` adjusted if any review-fix introduced budget-counted deviations.
- `progress/index.yaml` → append new session entry (type: `review` for APPROVE / clean pass; type: `review-fix` if review-fix ran).

## Diagrams

Phase 7.5's tasks list `architecture/reconciliation-flow.md` in ifm-7.5-1's diagrams array. If review or review-fix surfaced that the diagram is now stale (e.g., the new walker is not depicted), record the gap as a follow-up; do not redraw here.

## What you do NOT do

- Do NOT write code or modify source files.
- Do NOT run validation commands — the review subagent already did.
- Do NOT run `git commit`. Orchestrator owns commits (lesson `agent-git-discipline` weight 3) — at this point the orchestrator commits the entire phase's authored content (per `create-next-task` SKILL's "Committing After Approval" section) using the standard commit message format.

## Output

- `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md` (review variant).
- `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
- Updated `tasks/index.yaml` and `progress/index.yaml`.
- New progress session `.md` file under `progress/`.
