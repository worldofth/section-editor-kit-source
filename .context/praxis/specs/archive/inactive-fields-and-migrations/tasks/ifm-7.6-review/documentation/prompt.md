# Documentation — ifm-7.6-review

You are the documentation step for the Phase 7.6 review task. Adapt `.context/praxis/templates/documentation/review.md` — the review-pipeline-specific variant. The context fields this step expects are `review_handoff`, `human_decision_handoff`, optional `review_fix_handoff`, and `task_status_intent` (from the orchestrator's routing).

## Your job

- Read every prior handoff for this review task: `handoffs/review-result*.md`, `handoffs/human-decision-result*.md`, `handoffs/review-fix-result*.md` (if review-fix ran), plus process reflections. Pick the LATEST iteration of each as canonical.
- Read the orchestrator-provided `task_status_intent` — which is one of:
  - `APPROVE` → set this review task's status to `passed`, failure_count unchanged.
  - `REQUEST_CHANGES` after successful review-fix → set status to `passed`.
  - `REQUEST_CHANGES` with unresolved findings → set status to `failed` with the unresolved findings as the failure reason.
  - `BLOCK` → set status to `failed`; orchestrator-named most-relevant task ALSO gets `status: failed`.
- Update `tasks/index.yaml` for this review task per the status intent.
- Update Phase 7.6's overall closure: if all six tasks (1, 2, 3, 4, 5, review) closed cleanly, set `current_phase` to `999` and `next_task` to `ifm-final-2`.
- Write a new progress session under `progress/` per the two-step pattern, type `review` or `review-fix`.

## What to capture in the progress session

- Review verdict (APPROVE / REQUEST_CHANGES / BLOCK) with rationale
- Per-section summary of the review report (Section 1 finding counts; Section 2 lesson recommendations applied; Section 3 template recommendations applied)
- Phase-Specific Analyses appendices verdicts (A through E)
- If review-fix ran: per-finding remediation status; new findings surfaced (if any)
- Cross-source parity verification outcome (Appendix A verdict)
- Architectural-finding disposition for ifm-7.6-3 and ifm-7.6-5 (Appendix B verdicts)
- Live regression fixture intactness (Appendix C verdict)
- Deviation budget reconciliation outcome (Appendix D — rate normalised or overflowed)
- Coverage matrix completeness per cell (Appendix E)

## Status writes

- `tasks/index.yaml` → this review task's `status: passed | failed`; `failure_count: <count>`; `last_failure_reason: <reason if failed>`
- `tasks/index.yaml` → if Phase 7.6 closes cleanly: `current_phase: 999`, `next_task: ifm-final-2`
- `tasks/index.yaml` → `meta.deviation_tracking.current_count` adjusted if any review-fix introduced budget-counted deviations; `tasks_with_deviations` updated as needed
- `progress/index.yaml` → append new session entry (type: `review` for APPROVE / clean pass; type: `review-fix` if review-fix ran)

## Diagrams

Phase 7.6's tasks have empty `diagrams` arrays — no diagram updates expected. If review or review-fix surfaced that an existing diagram is now stale (e.g., `architecture/reconciliation-flow.md` doesn't depict the runner-level dotted-path-into-tabs traversal after an ifm-7.6-3 fix), record the gap as a follow-up; do not redraw here.

## Cross-task closure note

Phase 7.6 was a post-closure carve-out — the original `ifm-final` task already ran on 2026-05-19 and moved the spec to `completed.yaml`. The spec was re-opened the same day (see `active.yaml`'s `reopen_reason` for `inactive-fields-and-migrations`). After Phase 7.6 closes, `ifm-final-2` (Phase 999) needs to:

1. Move the spec entry from `active.yaml` back to `completed.yaml`
2. Update the `completed.yaml` entry to reflect the post-Phase-7.6 final state (extended summary, final deviation count)

`ifm-final-2`'s folder hasn't been authored yet — that's a subsequent create-next-task pass. The documentation step here just sets `next_task: ifm-final-2` so the next create-next-task run targets the correct task.

## What you do NOT do

- Do NOT write code or modify source files.
- Do NOT run validation commands — the review subagent already did.
- Do NOT run `git commit`. Orchestrator owns commits (lesson `agent-git-discipline` weight 3) — at this point the orchestrator commits the entire phase's authored content (per `create-next-task` SKILL's "Committing After Approval" section) using the standard commit message format.
- Do NOT author ifm-final-2's folder content.

## Output

- `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md` (review variant)
- `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`
- Updated `tasks/index.yaml` and `progress/index.yaml`
- New progress session `.md` file under `progress/`
