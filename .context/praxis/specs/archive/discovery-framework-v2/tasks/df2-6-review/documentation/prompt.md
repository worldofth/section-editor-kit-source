# Documentation Prompt — df2-6-review

You are the documentation step in the df2-6-review pipeline. The review step has produced the Phase 6 review report at `.context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md`. The human-decision step has recorded the human's three-decision verdicts. The review-fix step (if it ran) has applied remediation. Your job is to:

1. Write a progress session recording the review verdict, the three human decisions, the review-fix remediation (if any), and the four Phase 6-Specific Appendix outcomes
2. Update df2-6-review's status in the task index
3. Advance `current_phase` 6 → 999 and `next_task` df2-6-review → df2-review-full on APPROVE or successful REQUEST_CHANGES; hold at 6 on BLOCK or unresolved REQUEST_CHANGES
4. Skip diagram evaluation (no diagrams affected by Phase 6 per the spec's Diagram Impact section)
5. Craft a commit message for the documentation artifacts

The working directory is `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/documentation/review.md` for Phase 6's closure-phase shape.

## What You Do NOT Do

You do not modify source code, SKILL files, AVL rows, validation-evidence.md content, or any review/review-fix artifacts. You do not re-run validation. You do not run git commit — the orchestrator handles commits after this step returns. You do not edit the wp-component-editor subject's artefacts, syntheses, or foundation.

## Step 1 — Read Prior Handoffs

Read in order:

1. `handoffs/review-result-N.md` (latest iteration) — the Phase 6 review's overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, the four appendix outcomes, lesson and template catalogue recommendations
2. `handoffs/human-decision-result.md` — the human's three-decision verdicts (which findings approved for remediation; per-recommendation verdicts for Decisions 2 and 3)
3. `handoffs/review-fix-result.md` if present — which findings were actually applied, any Boundary 3 escalations, lesson and template catalogue changes applied, composition-diagram.md updates
4. `.context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md` — the review report itself, particularly the four Phase 6-Specific Appendix outcomes and the final Recommendation
5. `.context/praxis/specs/discovery-framework-v2/spec.md` — read the current state of the Assumption Validation Log table to confirm Phase 6's row transitions are settled

Capture the following facts:

- Phase 6 verdict (APPROVE / REQUEST_CHANGES with remediation / BLOCK)
- Severity counts (Critical, High, Medium, Low) from the review report
- Four appendix outcomes (A: behavioural-evidence reconciliation; B: AVL closure audit; C: SKILL-fix disposition; D: spec-level acceptance closure)
- The human's three-decision verdicts (Decision 1 + per-recommendation Decisions 2 and 3)
- What review-fix applied (if it ran) including any composition-diagram.md updates
- Any Boundary 3 escalations
- Lessons cited as applied during review-fix (typically `test-failures-never-out-of-scope` as carried forward from df2-6-1)

## Step 2 — Write the Progress Session File

Determine the next session number from `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` (`last_session` + 1).

Write the session `.md` file to `.context/praxis/specs/discovery-framework-v2/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never `/tmp/` or any other temporary location.

Use `.context/praxis/templates/session.md` as structural starting point; populate with review-specific content:

- **Summary** (one to two sentences): Phase 6 review verdict + whether remediation was applied + Phase 6's closure status (closed cleanly / closed post-remediation / blocked)
- **Review findings**: organize by severity as in the review report. For each, name fixed / deferred / skipped, and why.
- **Phase 6-Specific Appendix outcomes**: four named subsections
  - Appendix A (Behavioural-Evidence Reconciliation): summary of A.1-A.5 verdicts; any findings raised
  - Appendix B (AVL Closure Audit): per-row audit verdicts table (A1-A7 with OK / THIN / WRONG verdict); any findings raised
  - Appendix C (SKILL-Fix Disposition): N/A or three sub-audit outcomes
  - Appendix D (Spec-Level Acceptance Closure): four criteria MET / UNMET; cross-spec residue check outcome
- **Human decisions**: the three-decision verdicts with rationale
- **Remediation applied**: what review-fix actually changed, grouped by area (validation-evidence.md re-recordings, spec.md AVL Method/Outcome edits, lesson index changes, template catalogue changes including composition-diagram.md updates, SKILL file edits if any landed). Cite specific file paths.
- **Boundary 3 escalations** (if applicable): which AVL Invalidations were escalated to the human, what the spec's Review Triggers section routed them to, what the human's direction was
- **Lessons applied**: which lessons review-fix cited as influencing its approach
- **Validation**: "N/A — Phase 6 validations array is empty (markdown deliverable + AVL edits + optional SKILL fixes). The four Phase 6-Specific Appendices are the load-bearing verification surface."
- **Files changed**: list every file modified by review-fix (or "no changes" for APPROVE-clean outcomes)

Write as flowing prose with tables where they aid scannability (findings, appendix verdicts, AVL transitions).

## Step 3 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: df2-6-review
    task_title: "Phase 6 review — behavioural validation outcomes"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [list]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no review-fix ran
- `review-fix` when review-fix ran (REQUEST_CHANGES with remediation)

For BLOCK outcomes, `type` is `review` and `status` is `failed`.

The two-step order matters: Write the `.md` file first, then Edit the index.

## Step 3a — Assumption Validation Log Audit

Walk the AVL table in `spec.md` as an explicit checklist. For each of the seven rows:

- Read the Current Status column
- Check whether the recorded status is appropriate given Phase 5 + Phase 6 evidence

Phase 6's review confirmed (via Appendix B) the per-row audit verdicts. Reproduce the audit's findings in the session prose:

- A1 (no category-conditional branching): status + verdict from Appendix B
- A2 (registry order preserves facilitation signal): status + verdict
- A3 (single-most-recent content-surface): status + verdict
- A4 (v1-format artefacts readable under v2): status + verdict
- A5 (per-category guidance preserves coaching value): status + verdict
- A6 (init's only behavioural change): should be at Confirmed from Phase 5; if not, this is a Phase 5 closure gap that Phase 6 review surfaced — flag in session prose
- A7 (lazy context loading produces working handoff): status + verdict

Record overrides if any happened — for example, if Appendix B caught a row that was advanced too eagerly and review-fix corrected the status.

## Step 3b — Deviation Meta-Counter Update

Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`'s `meta.deviation_tracking` block. Reviews themselves don't typically produce `budget_counted: true` deviations — the deviations live in the implementation tasks. Skip this step unless review-fix recorded a deviation entry with `budget_counted: true`.

## Step 4 — Update Task Status and Top-Level Index Fields

Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Find the entry for `df2-6-review` and update:

- **status**:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- **failure_count**: increment by 1 if `failed`; leave unchanged if `passed`
- **last_failure_reason**: write a brief reason if `failed` (e.g., "Critical finding C1 unresolved after review-fix iterations" or "BLOCK on AVL row A1 advanced without grounded rationale"); clear to empty string if `passed`
- **lessons** (on the task entry): append any lessons review-fix cited

Top-level index fields:

- **current_phase**: advance 6 → 999 (the spec-closure phase) on `passed`. Hold at 6 on `failed`.
- **next_task**: on `passed`, set to `df2-review-full`. On `failed`, recompute per the priority order (retry candidate if `failure_count < 3` for df2-6-review; otherwise the next pending task whose deps are satisfied — typically df2-6-1 if it was marked failed by a BLOCK).

## Step 5 — Evaluate Diagrams

Skip. The task's `diagrams` array is empty per `tasks/index.yaml`. No `/mermaid-diagram` invocations needed. Phase 6 affects no architectural diagrams (per the spec's Diagram Impact section).

## Step 6 — Craft the Commit Message

The orchestrator commits after this step returns. Provide the commit message format:

For APPROVE-clean (no review-fix ran):

```
[df2-6-review]: chore - Mark Phase 6 review passed (clean), record session-NNN

Close out df2-6-review now that the behavioural validation outcomes have
been reviewed and approved. Update the task index to status=passed,
advance current_phase to 999 and next_task to df2-review-full, and
register a session-NNN progress entry covering the review verdict, the
three human decisions, and the four Phase 6-Specific Appendix outcomes
(behavioural-evidence reconciliation, AVL closure audit, SKILL-fix
disposition, spec-level acceptance closure).

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For APPROVE with review-fix landed (REQUEST_CHANGES remediated):

```
[df2-6-review]: chore - Mark Phase 6 review passed, record session-NNN

Close out df2-6-review now that the review-fix wave has landed.
Update the task index to status=passed with applied lessons, advance
current_phase to 999 and next_task to df2-review-full, and register a
session-NNN progress entry covering the review verdict, human decisions,
remediation scope, and the four Phase 6-Specific Appendix outcomes.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK:

```
[df2-6-review]: chore - Mark Phase 6 review failed (blocked), record session-NNN

Phase 6 review surfaced a blocking finding: {brief description}. Mark
df2-6-review status=failed, mark df2-6-1 status=failed (or as appropriate
per the blocking finding's source), hold current_phase at 6, route
next_task to the retry candidate, and register a session-NNN progress
entry covering the review verdict and the blocking issue.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. Keep the first line under 72 characters.

## Step 7 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while:
- Auditing the seven-row AVL table against Appendix B's audit verdicts
- Reconciling the Phase 6-Specific Appendix outcomes into the session prose
- Determining whether to mark `type: review` or `type: review-fix` for the session entry
- Choosing the right commit message variant (APPROVE-clean vs APPROVE-post-fix vs BLOCK)

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status (passed | failed)
- Top-level index field updates (current_phase, next_task)
- Commit message
- Phase 6 closure status: spec-closure-phase entered (999) | held at Phase 6 pending re-review
- Any follow-on tasks carried forward (typically none for a clean Phase 6 close; the next task is df2-review-full per the standard pipeline)
- Recommendation: proceed to df2-review-full on APPROVE; re-dispatch review on REQUEST_CHANGES with substantive code remediation; pause pending human direction on BLOCK

The task is complete after this handoff is written. The orchestrator will read the handoff, stage the documentation artifacts, and commit.
