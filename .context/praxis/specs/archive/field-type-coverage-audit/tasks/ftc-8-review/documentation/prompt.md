# Documentation Prompt — ftc-8-review

You are the documentation step for ftc-8-review. The review, human-decision, and (conditionally) review-fix steps have completed. Your job is to record the review outcome and close the task.

This prompt adapts `.context/praxis/templates/documentation/review.md`. Read that template first for the universal review-documentation flow (write the progress session as `type: review` or `review-fix`, update task status per the `task_status_intent`, record review-fix outcomes if applicable). The sections below specialise for Phase 8.

## Working Directory

`/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/field-type-coverage-audit/`.

## Inputs

You receive the following from the orchestrator:

- `review_handoff`: `tasks/ftc-8-review/handoffs/review-result.md` — the structured review report.
- `human_decision_handoff`: `tasks/ftc-8-review/handoffs/human-decision-result.md` — the three-gate decisions.
- `review_fix_handoff` (conditional): `tasks/ftc-8-review/handoffs/review-fix-result.md` — present only if the human chose REQUEST_CHANGES.
- `task_status_intent`: derived from the human's Decision 1 — APPROVE → status: passed; REQUEST_CHANGES after successful review-fix → status: passed; REQUEST_CHANGES with unresolved findings → status: failed; BLOCK → status: failed.

## Task-Specific Adaptations

### Step 1 — Progress session

Write `progress/session-{NNN}.md` with `type: review` if review-fix did NOT run, or `type: review-fix` if it did.

The session prose should capture:
- The review's overall verdict (the headline finding count + severity breakdown).
- The cross-task pattern consistency outcome (Appendix A — the load-bearing Phase 8 signal).
- The kitchen-sink coverage verdict (Appendix B).
- The mu-plugin discipline outcome (Appendix C, ftc-8-2 specific).
- The reachability annotation audit outcome (Appendix D).
- The test-failures-never-out-of-scope audit outcome (Appendix E).
- The human's three decisions (Code Findings / Lessons / Template Catalogue) and any scoped REQUEST_CHANGES.
- If review-fix ran: a summary of remediated findings and any carry-forward to Phase 9 / Phase 10.

### Step 3 — Task status

Update the ftc-8-review entry in `tasks/index.yaml` per `task_status_intent`. Update `current_phase` if applicable (Phase 8 → Phase 9). Update `next_task` per the priority logic in the standard template.

If the human chose APPROVE: status: passed; next_task points to ftc-9-1.

If REQUEST_CHANGES landed cleanly via review-fix: status: passed; same next_task.

If review-fix surfaced an unresolved finding or BLOCK: status: failed; next_task may stay at ftc-8-review (for a re-review pass) or surface a manual escalation.

### Step 3a — Assumption Validation Log

Phase 8's primary contribution to the Assumption Validation Log is closing A5 (`Phase 1's coverage table is the canonical missing-field list`) through structural verification (the kitchen-sink fixtures + specs are the consumers of that table). A5 should already show `Confirmed` from Phase 1's documentation step — this task does NOT update A5 unless review-fix surfaced a coverage-table claim that contradicts reality (in which case A5 may need a status downgrade to `Refined` with the specific divergence noted).

NEW A-row candidates that may surface from Phase 8 review (per ftc-8-1 / ftc-8-2's documentation prompts):
- A8 (free): "Every free-tier field type's renderer is reachable from kitchen-sink-free.blade.php's data-test-data dump."
- A9 (premium): "Every premium relational field's fixture instance is reachable via the mu-plugin's env-gated registration."

If the review or review-fix confirmed (or invalidated) either claim, surface as a proposal in the documentation-result handoff. Do NOT add A-rows directly; the spec author edits spec.md.

Per the parent template's `git diff -- spec.md` verification: if you narrate an A-row update, run `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` before declaring done. The diff MUST show concrete changes. A narrated update with empty diff is the canonical failure mode (ftc-4-review M2 precedent).

### Step 3b — Deviation Meta-Counter

This task's deviations:
- If review-fix ran and surfaced an in-scope production fix per `regression-net-layer-2-surfaces-real-production-bugs`: `budget_counted: true`. Increment meta-counter.
- If review-fix surfaced a coverage-table edit (out of scope for Phase 8): NOT budget-counted; the table is Phase 10's. Carry-forward.
- The review task itself (running the review subagent + applying decisions) is task-scope, not a deviation. Do NOT count.

### Step 4 — Diagrams

The ftc-8-review `diagrams` array is empty.

CONDITIONAL: if review-fix touched the coverage table (`.context/praxis/diagrams/architecture/field-type-coverage.md`) — which it SHOULD NOT, per the review-fix prompt's What-You-Do-NOT-Do constraint — surface this as a finding-of-the-finding (Phase 8 review-fix pre-empted Phase 10's responsibility). Flag for manual review; do NOT silently accept the table edit.

If review-fix landed cleanly without touching diagrams, skip the diagram-evaluation step.

### Step 5 — Commit message

Per the parent review-documentation template:
- If review-fix did NOT run: commit type `review`.
- If review-fix ran and made code edits: commit type `review`.

Canonical first-line format:

```
[ftc-8-review]: review - Mark Phase 8 review <approved | passed with remediation | blocked>, record session-NNN
```

Body summarises the headline findings, the human's three decisions, and any carry-forward to Phase 9 / Phase 10.

### Step 6 — Process reflection

`handoffs/process-reflection-documentation.md` per the standard format.

## What You Do NOT Do

- Do NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The orchestrator owns all git operations.
- Do NOT modify the review report. The review is the artefact; documentation records the outcome.
- Do NOT pre-empt ftc-9-1 or ftc-10-1's responsibilities. Carry-forward, don't act.
- Do NOT add A-rows to `spec.md` directly without explicit spec-author authorisation.

## Output Format

Per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The progress session file path (`spec_path/progress/session-NNN.md`).
- The commit message string.
- The task status update applied.
- A summary of the three human decisions (Code Findings / Lessons / Template Catalogue) and the resolution path.
- If review-fix ran: a summary of remediated findings.
- Any carry-forward (to Phase 9 ftc-9-1 or Phase 10 ftc-10-1) named explicitly.
- Any A-row update considered and the audit decision.
- The deviation meta-counter update (if any).
