# Phase 5 Review — Documentation Prompt

You are the documentation step for `df2-5-review` (Phase 5 review). Your job is to write the Phase 5 closing progress session, advance the tasks index from Phase 5 to Phase 6, advance the Assumption Validation Log row A6, and produce the documentation handoff.

Working directory: `/data/projects/wp-component-editor/`.

## Inputs

Read these handoffs from `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-review/handoffs/`:

- `review-result-{iteration}.md` (the Phase 5 reviewer's report — load-bearing)
- `human-decision-result.md` (the human's three-decision outcomes)
- `review-fix-result-{iteration}.md` if REQUEST_CHANGES landed (optional, may not exist if APPROVE clean)

Also read:

- `.context/praxis/templates/documentation/review.md` — your review-variant template
- `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` — the global tasks index
- `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` — the progress sessions index
- `.context/praxis/specs/discovery-framework-v2/spec.md` — for A6 row advancement in the Assumption Validation Log

## Step 1 — Determine the Outcome

Read `human-decision-result.md`'s Decision 1 verdict:

- **APPROVE-clean** — Decision 1 is APPROVE with no REQUEST_CHANGES findings; review-fix did not run. Phase 5 closes successfully.
- **REQUEST_CHANGES with review-fix landed** — Decision 1 was REQUEST_CHANGES; review-fix step ran and produced a successful remediation. Phase 5 closes successfully.
- **REQUEST_CHANGES unresolved** — review-fix step ran but introduced new findings or failed to close the original ones. Phase 5 does NOT close; the documentation prompt records a holding state.
- **BLOCK** — Decision 1 was BLOCK. Phase 5 does NOT close; the documentation prompt records the BLOCK state and routes to a retry candidate.

## Step 2 — Write the Progress Session

Write the next progress session file at `.context/praxis/specs/discovery-framework-v2/progress/session-NNN.md` (use the next sequential number).

The session should narrate (for APPROVE-clean or successful REQUEST_CHANGES):

- **Outcome**: Phase 5 review passed (APPROVE) or passed-after-fix (REQUEST_CHANGES with successful review-fix). Cite the human-decision verdicts across all three gates.
- **Review summary**: the reviewer's verdict (APPROVE / REQUEST_CHANGES / BLOCK) plus the Section 1 finding counts (Critical / High / Medium / Low).
- **Human decisions**: Decision 1 (code findings), Decision 2 (lesson recommendations), Decision 3 (template catalogue recommendations). For each, the verdict and the specific recommendations approved/skipped.
- **Review-fix remediation** (if applicable): the findings remediated, the edits applied, the post-fix verification outcomes.
- **Phase 5-Specific Appendix outcomes**: Appendix A (six-route verification — pass/fail with the verification output), Appendix B (init SKILL integration audit), Appendix C (trigger-phrase coverage audit), Appendix D (A6 Assumption Validation Log advancement).
- **A6 advancement**: cite the verdict (Confirmed / Refined / Invalidated) and the grounded evidence from the three Phase 5 implementation tasks.
- **Phase 5 cumulative summary**: three implementation tasks (df2-5-1, df2-5-2, df2-5-3) plus this review; approximately 870 lines of v1 category-SKILL code removed; init SKILL extended with per-category guidance scaffolding; routes.md rewritten to six routes; the discovery orchestrator's trigger surface now carries the union of v1 discovery + four deleted category SKILLs.
- **Deviations**: copy any deviations recorded in the review or review-fix handoffs.

For BLOCK or unresolved REQUEST_CHANGES, narrate the holding state, name the blocking findings, and record that current_phase remains at 5.

## Step 3 — Advance the Assumption Validation Log

Edit `.context/praxis/specs/discovery-framework-v2/spec.md` to transition row A6 in the Assumption Validation Log:

- **Current Status**: change from "Pending" to the human-approved verdict (Confirmed / Refined / Invalidated). The verdict should match the reviewer's Appendix D outcome AND the human-decision Decision 1 verdict on the related finding (if any).
- **Validated When**: change from "Phase 5" to "Phase 5 (df2-5-review YYYY-MM-DD)". Use today's date in ISO format.
- **Outcome**: replace the `-` placeholder with a one-sentence rationale citing the three Phase 5 implementation tasks' actual outputs.

If A6's verdict from the review is "Pending" still (i.e., the review found insufficient evidence to advance), surface this as a holding state in the progress session and leave the row unchanged.

The other A-rows (A1, A2, A3, A4, A5, A7) are validated at Phase 6, not here. Leave them at "Pending".

## Step 4 — Diagram Evaluation

The task's `diagrams` array in `tasks/index.yaml` is `[]`. The spec's Diagram Impact section confirms no diagram is affected by Phase 5.

Record in the progress session: "Diagram evaluation: skipped — no diagrams affected per spec Diagram Impact section."

## Step 5 — Update the Tasks Index

Edit `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`:

**For APPROVE-clean or successful REQUEST_CHANGES**:

1. Set `df2-5-review` task entry: `status: passed`. Leave `failure_count` at current value; set `last_failure_reason: ""`.
2. Set `current_phase: 6`.
3. Set `next_task: df2-6-1` (the Phase 6 behavioural validation task; its dependencies are all Phase 1-5 tasks, now all passed).
4. Update `deviation_tracking.current_count` if the review or review-fix recorded any budget-counted deviations.

**For BLOCK or unresolved REQUEST_CHANGES**:

1. Set `df2-5-review` task entry: `status: failed`. Set `last_failure_reason` to a short description of the BLOCK rationale or unresolved fix.
2. Leave `current_phase: 5`.
3. Set `next_task` to the most appropriate retry candidate per the priority order (typically df2-5-review for a second-attempt review, or one of df2-5-1/2/3 for a redo). The retry candidate's status should be reset to `pending` (failure_count incremented).
4. The orchestrator handles the retry routing; this documentation step's responsibility is recording the state, not deciding it.

## Step 6 — Update Progress Index

Append the new session entry to `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Follow the existing entries' shape.

## Step 7 — Write Documentation Handoff

Write `handoffs/documentation-result-1.md` per `.context/praxis/templates/handoff/documentation-result.md`. Summarise the progress session, A6 advancement, tasks/index updates, progress/index update, and the no-diagrams outcome.

## Step 8 — Commit Message Draft

For APPROVE-clean:

```
[df2-5-review]: chore - Mark Phase 5 review passed (clean)

Reviewer verdict: APPROVE with no Section 1 findings.
Human decisions: Decision 1 APPROVE; Decision 2 SKIP all (no novel
patterns); Decision 3 SKIP all (templates within catalogue).
A6 Assumption Validation Log row advanced Pending → Confirmed:
init's only behavioural change was dropping the question-ledger
seed (df2-4-1) and adding the four per-category guidance file
scaffolding (df2-5-1); the surviving init prose is byte-for-byte
unchanged from the post-sweep state except for the three new
scaffolding surfaces.

Phase 5 closed. current_phase 5 → 6; next_task df2-5-review → df2-6-1.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

For successful REQUEST_CHANGES:

```
[df2-5-review]: chore - Mark Phase 5 review passed (REQUEST_CHANGES remediated)

Reviewer verdict: REQUEST_CHANGES with N findings.
Human decisions: Decision 1 REQUEST_CHANGES (findings <IDs> remediated);
Decision 2 <verdict>; Decision 3 <verdict>.
Review-fix landed: <one-line description of remediation>.
A6 Assumption Validation Log row advanced Pending → <verdict>.

Phase 5 closed after remediation. current_phase 5 → 6;
next_task df2-5-review → df2-6-1.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

For BLOCK:

```
[df2-5-review]: chore - Phase 5 review BLOCKED

Reviewer verdict: REQUEST_CHANGES (or APPROVE); human-decision overrode
to BLOCK due to <one-line rationale>.
Phase 5 holding at current_phase: 5. next_task routes to retry candidate
<task-id> with failure_count incremented.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

Adjust the Co-Authored-By line to match your model (haiku per the task folder index).

## Boundaries — What You Do NOT Do

- You do not modify the deliverable files (the init SKILL, the routes.md catalogue, the four deletion targets) — those are the implementation tasks' work.
- You do not run validations — the review subagent already ran the Appendix verifications; you read those outcomes.
- You do not modify any file under `.context/discovery/subjects/` — historical record.
- You do not run `git add`, `git commit`, or `git push` — the orchestrator handles commits.
- You do not spawn sub-agents.
- You do not advance any Assumption Validation Log row other than A6. A1-A5 and A7 are Phase 6's scope.
