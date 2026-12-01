# Documentation — wpi-4-review

You are the documentation agent for `wpi-4-review`. The review pipeline's context contract differs from the standard pipeline: you consume the review handoff, the human-decision handoff, and (optionally) the review-fix handoff. You record the review outcome as a single progress session and update task status per the orchestrator's `task_status_intent` signal.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. The review report at `.context/praxis/specs/wordpress-integrations/reviews/phase-4-review.md`.
2. The review handoff at `handoffs/review-result.md`.
3. The human-decision handoff at `handoffs/human-decision-result.md`.
4. The review-fix handoff at `handoffs/review-fix-result.md` (only if the human chose REQUEST_CHANGES and review-fix ran).
5. The handoff index at `handoffs/index.yaml`.
6. The progress index at `.context/praxis/specs/wordpress-integrations/progress/index.yaml`.
7. The global tasks index at `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.
8. The spec at `.context/praxis/specs/wordpress-integrations/spec.md` (specifically the Assumption Validation Log row A3).

## What to write

### (1) Session entry

Write `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` where `{NNN}` is the next available session number.

Session content captures:

- **Task ID + title**: `wpi-4-review` — Phase 4 review — Yoast SEO content-analysis integration
- **Phase**: 4
- **Type**: `review` (if APPROVE or BLOCK without review-fix), `review-fix` (if REQUEST_CHANGES with review-fix executing). Match the type per the existing progress sessions for phase-1-review, phase-2-review, phase-3-review.
- **Final verdict**: APPROVE / REQUEST_CHANGES / BLOCK per the human-decision handoff.
- **Summary** (2 paragraphs):
  - Paragraph 1: what the review found across the three sections + three appendices. Brief, audit-trail-grade.
  - Paragraph 2: the human's decisions and the outcome (if review-fix ran, what was fixed; if APPROVE, the clean pass).
- **Decisions captured**:
  - Decision 1 (Code Findings): N accepted, M rejected, K deferred.
  - Decision 2 (Lessons): list approved + rejected.
  - Decision 3 (Catalogue): list approved + rejected.
- **Appendix outcomes**:
  - Appendix A (defensive-posture re-verification): outcome.
  - Appendix B (sync-callback discipline): outcome.
  - Appendix C (apiFetch rejection-shape): outcome.
- **Review-fix outcome** (if applicable): paste the review-fix handoff's "Approved findings remediated" + "Approved lessons drafted" + "Approved catalogue changes applied" sections.
- **Phase 4 closure signal**: when this task passes, Phase 4 is fully complete; `wpi-5-1` is the next pending task.

### (2) Update progress index

Append a session entry to `progress/index.yaml`:

```yaml
- session: NNN
  date: YYYY-MM-DD
  task: wpi-4-review
  type: review        # or review-fix
  verdict: passed     # or failed
  file: session-NNN.md
```

### (3) Update task status

Edit `tasks/index.yaml` for the `wpi-4-review` entry. The orchestrator passes a `task_status_intent` signal:

- **APPROVE** → status: `passed`, failure_count unchanged.
- **REQUEST_CHANGES** after successful review-fix → status: `passed`.
- **REQUEST_CHANGES** with unresolved findings → status: `failed`.
- **BLOCK** → status: `failed`.

If `BLOCK`, also update the `last_failure_reason` field on the relevant Phase 4 task(s) (`wpi-4-1` and/or `wpi-4-2`) per the review's evidence — the BLOCK verdict typically signals a Critical defect in the implementation tasks, not in the review itself.

### (4) Update next_task pointer

After `wpi-4-review` passes (APPROVE or REQUEST_CHANGES + successful review-fix), `next_task` becomes `wpi-5-1`. Edit the top-level `next_task` field.

If BLOCK, leave `next_task` as the blocked Phase 4 task (the orchestrator will not advance past the block).

### (5) Diagram update assessment

Read `.context/praxis/diagrams/architecture/overall-architecture.md`. The wpi-4-2 documentation step may have already updated this diagram. If it did, confirm the update reflects the Yoast bridge accurately. If it did not, the review may have surfaced a finding recommending the update; if so, and the human approved it, the review-fix handoff should have applied it — confirm.

If the diagram still does not reflect the wpi-4-2 surface and no remediation was approved, surface as an observation in the session (not a finding — findings are the review subagent's output, not the documentation step's).

### (6) Assumption A3 audit

Read the Assumption Validation Log row A3 in spec.md. The wpi-4-2 documentation step should have updated it to `Confirmed`, `Refined`, or `Pending` with justification. Confirm at HEAD:

- If `Confirmed` or `Refined`: no action.
- If still `Pending`: surface as an observation in the session. The review may have caught this and recommended an update; if so, the review-fix should have applied it.

### (7) Commit type signal

Recommend a commit message body for the orchestrator:

```
[wpi-4-review]: review - Phase 4 review {APPROVED|REQUEST_CHANGES|BLOCKED}

<one-paragraph summary of review outcome>

Review report: .context/praxis/specs/wordpress-integrations/reviews/phase-4-review.md
Findings: <N> ({Critical}, {High}, {Medium}, {Low})
Decisions: Decision 1 <outcome>, Decision 2 <outcome>, Decision 3 <outcome>
Phase 4 implementation closure: <complete | blocked pending remediation>

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Commit type is `review` for clean APPROVE or REQUEST_CHANGES + review-fix paths. For BLOCK, `chore` may be more appropriate (no remediation was applied; the commit just records the block). Match the existing phase-{1,2,3}-review commit's type convention.

### (8) Phase 4 closure signal

If the verdict is APPROVE (or REQUEST_CHANGES + successful review-fix), explicitly note in the session:

> Phase 4 is fully complete. All implementation tasks (`wpi-4-1`, `wpi-4-2`) have passed and the phase review has approved. The next pending task is `wpi-5-1` (Phase 5: TanStack Query migration for relational fields).

## What you do NOT do

- You do NOT write code or apply fixes. The review-fix step did that (if it ran).
- You do NOT re-run validations. The review subagent ran the appendices.
- You do NOT run `git commit`. The orchestrator owns commits.
- You do NOT spawn sub-agents.

## Output

Write your handoff to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`:

1. **Session reference**: path to the new `session-NNN.md`.
2. **Progress-index update**: the appended YAML snippet.
3. **Tasks-index update**: the YAML diff (status, next_task, last_failure_reason if applicable).
4. **Spec.md A3 audit**: status at HEAD + any action recommendation.
5. **Diagram outcome**: updated, confirmed-already-updated, or deferred.
6. **Phase 4 closure signal**: explicit statement of phase completion + next task.
7. **Recommended commit message**: the full body for the orchestrator.
8. **Process reflection**: write to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
