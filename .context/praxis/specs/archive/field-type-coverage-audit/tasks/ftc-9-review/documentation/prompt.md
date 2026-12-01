# Documentation Prompt — ftc-9-review

You are the documentation step for ftc-9-review. The review, human-decision, and (conditionally) review-fix steps have completed. Your job is to record the review outcome and close the task.

This prompt adapts `.context/praxis/templates/documentation/review.md`. Read that template first for the universal review-documentation flow (write the progress session as `type: review` or `review-fix`, update task status per the `task_status_intent`, record review-fix outcomes if applicable). The sections below specialise for Phase 9.

## Working Directory

`/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/field-type-coverage-audit/`.

## Inputs

You receive the following from the orchestrator:

- `review_handoff`: `tasks/ftc-9-review/handoffs/review-result.md` — the structured review report.
- `human_decision_handoff`: `tasks/ftc-9-review/handoffs/human-decision-result.md` — the three-gate decisions.
- `review_fix_handoff` (conditional): `tasks/ftc-9-review/handoffs/review-fix-result.md` — present only if the human chose REQUEST_CHANGES.
- `task_status_intent`: derived from the human's Decision 1 — APPROVE → status: passed; REQUEST_CHANGES after successful review-fix → status: passed; REQUEST_CHANGES with unresolved findings → status: failed; BLOCK → status: failed.

## Task-Specific Adaptations

### Step 1 — Progress session

Write `progress/session-{NNN}.md` with `type: review` if review-fix did NOT run, or `type: review-fix` if it did.

The session prose should capture:

- The review's overall verdict (the headline finding count + severity breakdown).
- The Regression-Net Invariant Verification audit outcome (Appendix A — the load-bearing Phase 9 signal). State the verdict: PASS / CONDITIONAL PASS / FAIL / NOT RUN. If PASS, narrate the three asset-hash transitions briefly (baseline → reverted → restored). If anything other than PASS, name the gap explicitly.
- The multi-layer assertion shape outcome (Section 1 findings related to Layer 1 / Layer 2 / apiFetch rejection-shape).
- The fixture-isolation discipline outcome (no committed-fixture mutation; `afterEach` cleanup robust).
- The cross-source schema parity outcome (`wce_e2e_test`, `referenced_post` counts agreed across spec + mu-plugin + fixtures).
- The human's three decisions (Code Findings / Lessons / Template Catalogue) and any scoped REQUEST_CHANGES.
- If review-fix ran: a summary of remediated findings and any carry-forward to Phase 10.

### Step 3 — Task status

Update the ftc-9-review entry in `tasks/index.yaml` per `task_status_intent`. Update `current_phase` if applicable (Phase 9 → Phase 10). Update `next_task` per the priority logic in the standard template.

- If the human chose APPROVE: status: passed; next_task points to ftc-10-1.
- If REQUEST_CHANGES landed cleanly via review-fix: status: passed; same next_task.
- If review-fix surfaced an unresolved finding or BLOCK: status: failed; next_task may stay at ftc-9-review (for a re-review pass) or surface a manual escalation.

### Step 3a — Assumption Validation Log

Phase 9's primary contribution to the Assumption Validation Log is the **empirical confirmation** that ftc-7-1's hook fix is regression-pinned by a synthetic Playwright spec. This corroborates A1 (`SearchCombobox renders a loading state when query is in-flight with empty search`) and A2 (`No usePostSearch/useUserSearch caller depends on empty-search-disabled behaviour`) — both were `Confirmed` in Phase 7 (ftc-7-1). Phase 9's regression-net is the structural pin that prevents future regressions.

The Assumption Validation Log rows A1 and A2 are already Confirmed; this task does NOT update them unless review-fix surfaced evidence that contradicts Phase 7's verdict (e.g., the Regression-Net Invariant Verification revealed a code path Phase 7 missed). That would warrant a status downgrade to `Refined` with the specific divergence noted.

NEW A-row candidates that may surface from Phase 9 review:

- A8 (potential): "A synthetic Playwright regression-pin is sufficient to catch regressions in `usePostSearch`/`useUserSearch` empty-search behaviour." If Appendix A's verdict is PASS, the claim is Confirmed; the spec-author may want this captured.

If the review or review-fix confirmed (or invalidated) this claim, surface as a proposal in the documentation-result handoff. Do NOT add A-rows directly; the spec author edits `spec.md`.

Per the parent template's `git diff -- spec.md` verification: if you narrate an A-row update, run `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` before declaring done. The diff MUST show concrete changes. A narrated update with empty diff is the canonical failure mode (ftc-4-review M2 precedent).

### Step 3b — Deviation Meta-Counter

This task's deviations:

- If review-fix ran and surfaced an in-scope production fix per `regression-net-layer-2-surfaces-real-production-bugs`: `budget_counted: true`. Increment meta-counter. (Unlikely for Phase 9 — the deliverable is one spec file with no production code under review.)
- If review-fix surfaced a template-catalogue addition (Decision 3 approved): NOT budget-counted; the catalogue update is praxis infrastructure. Carry-forward as its own task if scoped that way.
- The review task itself (running the review subagent + applying decisions) is task-scope, not a deviation. Do NOT count.

### Step 4 — Diagrams

The ftc-9-review `diagrams` array is empty. Phase 9's deliverable is a Playwright spec, not a diagram-affecting code change.

If review-fix touched any production code (very unlikely — out of scope), evaluate whether the change affects any diagram in the spec's `diagrams` arrays. Almost certainly skip the diagram-evaluation step.

### Step 5 — Commit message

Per the parent review-documentation template:

- If review-fix did NOT run (APPROVE path): commit type `review`. The commit captures only the review report + progress session + task index updates.
- If review-fix ran and made spec edits: commit type `review`. The commit captures the spec edits + review report + progress session + task index updates.

Canonical first-line format:

```
[ftc-9-review]: review - Mark Phase 9 review <approved | passed with remediation | blocked>, record session-NNN
```

Body summarises the Regression-Net Invariant Verification outcome (the load-bearing Phase 9 signal), the headline findings, the human's three decisions, and any carry-forward to Phase 10.

### Step 6 — Process reflection

`handoffs/process-reflection-documentation.md` per the standard format.

## What You Do NOT Do

- Do NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The orchestrator owns all git operations.
- Do NOT modify the review report. The review is the artefact; documentation records the outcome.
- Do NOT pre-empt ftc-10-1's responsibilities. Carry-forward, don't act.
- Do NOT add A-rows to `spec.md` directly without explicit spec-author authorisation.
- Do NOT re-run the Regression-Net Invariant Verification — that's the evaluator's responsibility for ftc-9-1 and (conditionally) review-fix's responsibility if Layer 1 / Layer 2 was touched.

## Output Format

Per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The progress session file path (`spec_path/progress/session-NNN.md`).
- The commit message string.
- The task status update applied.
- A summary of the three human decisions (Code Findings / Lessons / Template Catalogue) and the resolution path.
- The Regression-Net Invariant Verification verdict from Appendix A (PASS / CONDITIONAL PASS / FAIL / NOT RUN), narrated briefly.
- If review-fix ran: a summary of remediated findings.
- Any carry-forward (to Phase 10 ftc-10-1) named explicitly.
- Any A-row update considered and the audit decision.
- The deviation meta-counter update (if any).
