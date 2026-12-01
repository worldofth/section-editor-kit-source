# Documentation Prompt — mwpr-5-review

You are the documentation step for the **Phase 5 review** task. Review tasks have a different pipeline shape than implementation tasks. Adapted from `templates/documentation/review.md`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step after you return.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-5-review`
- `task_title`: "Phase 5 review"
- `task_complexity`: `1hr`
- `review_handoff`: `tasks/mwpr-5-review/handoffs/review-result.md` (the Phase 5 review report)
- `human_decision_handoff`: `tasks/mwpr-5-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/mwpr-5-review/handoffs/review-fix-result.md` (absent for APPROVE path; present for REQUEST_CHANGES path)
- `task_status_intent`: orchestrator-passed object:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `5`
- `lessons_applied`: lessons cited by review-fix (if it ran)

## How to Work

### Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff**: overall verdict, finding counts by severity, lesson recommendations, template catalogue recommendations, the four Phase 5-Specific Analyses appendix verdicts (Memory-Tree Cleanup, Detail-File Classification Audit, Spec-Level Acceptance Closure, Not-Git-Tracked Audit Trail Verification).
- **From the human-decision handoff**: per-decision verdicts (APPROVE/REQUEST_CHANGES/BLOCK for code; per-recommendation verdicts for lessons and templates).
- **From the review-fix handoff (if present)**: findings actually fixed, deferred items, lesson and template changes applied, validation results, recommend-re-review verdict.

Do not paraphrase into a lossy summary; capture concrete decisions and outcomes including severity counts, deferred items, and any wave split.

### Step 2 — Write the Progress Session

Determine the next session number: `last_session + 1`. Write the session `.md` file to:

```
.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/session-{NNN}.md
```

(zero-padded to 3 digits)

Use `.context/praxis/templates/session.md` as structural starting point. Populate with review-specific content:

- **Summary**: 1–2 sentences capturing the verdict, whether remediation was applied, and whether Phase 5 is now clean.
- **Review findings**: organize by severity as in the review report. State per finding: fixed / deferred / skipped (with reason).
- **Phase 5-Specific Analyses results**: copy the four appendix verdicts (Memory-Tree Cleanup Verdict, Detail-File Classification Audit summary, Spec-Level Acceptance Closure result, Not-Git-Tracked Audit Trail Verification result). These are load-bearing for the spec's audit trail.
- **Human decisions**: what the human approved/modified/skipped for code findings, lesson recommendations, template catalogue updates.
- **Remediation applied** (if review-fix ran): what was actually changed, grouped by area (memory-tree fixes, in-repo fixes, lessons, templates). Cite specific file paths and line references.
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State where the deferral is recorded.
- **Follow-on tasks suggested**: any work flagged but not executed.
- **Lessons applied**: lessons cited by review-fix as influencing its approach.
- **Validation**: final test counts, type-check, lint, build results for the review-fix wave(s) if applicable.

Write as clear flowing prose. Use markdown tables where genuinely clearer (findings tables with severity columns, classification-audit tables).

### Step 3 — Update the Progress Index

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-5-review
    task_title: "Phase 5 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-ids cited by review-fix]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (REQUEST_CHANGES)

Write the `.md` file first, then Edit the index.

### Step 4 — Update Task Status and Top-Level Index Fields

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`.

**Task-level fields** (for the `mwpr-5-review` entry):

1. `status`: set based on `task_status_intent.status` — `passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings.
2. `failure_count`: increment by 1 if failed; leave unchanged if passed.
3. `last_failure_reason`: brief reason if failed; clear to empty if passed.
4. `lessons` (on the task entry): append any lesson IDs the review-fix step cited as applied.

**Top-level index fields**:

5. `current_phase`: `mwpr-5-review` is in phase 5. If 5 > existing `current_phase`, set to 5. Phase boundaries cross on a passing phase review — this is the place that advances `current_phase` for Phase 5's completion.
6. `next_task`: recompute via priority order — retry candidates first, then next pending task whose dependencies are all `passed` or `superseded`. After `mwpr-5-review` passes, the next task is `mwpr-review-full` (phase 999, full-spec review, depends on all five phase reviews).

If `mwpr-5-review` fails (BLOCK), `next_task` should remain `mwpr-5-review` (it has `failure_count < 3`) as a retry candidate, OR the orchestrator may route to a remediation flow per spec convention. Defer to the recorded `task_status_intent`.

### Step 5 — Diagrams

The task's `diagrams` array is `[]`. Skip this step. (If review-fix happened to touch architecture-bearing files in the spec, evaluate per the standard procedure — but Phase 5's surface is markdown-only and not architecture-bearing.)

### Step 6 — Craft the Commit Message

Most review tasks' review-fix step (if it ran) commits its changes as wave commits before the documentation step runs. Your commit covers only the documentation artefacts: the new session file, the updated progress index, the updated task index, the review report, and the handoff artefacts. Do not re-commit code changes that are already in the history.

For APPROVE (clean):

```
[mwpr-5-review]: chore - Mark Phase 5 review passed, record session-NNN

Close out the mwpr-5-review task with the Phase 5 implementation
(MEMORY.md cleanup) verified clean. Update the task index to
status=passed, advance current_phase to 5 (or beyond as appropriate
for the spec's phase-999 tasks), and set next_task to mwpr-review-full.
Register a session-NNN progress entry covering the review verdict,
human decisions, and Phase 5-Specific Analyses results.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful remediation:

```
[mwpr-5-review]: chore - Mark Phase 5 review passed (post-fix), record session-NNN
```

For BLOCK or unresolved REQUEST_CHANGES:

```
[mwpr-5-review]: chore - Mark Phase 5 review failed (blocked), record session-NNN
```

Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal placeholder.

### Step 7 — Process Reflection

Write a brief process reflection to `tasks/mwpr-5-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns encountered while reading the prior handoffs and updating indexes. Do not describe the review content.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (passed/failed)
- Top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Any follow-on tasks carried forward
- Whether a re-review is recommended (yes for REQUEST_CHANGES with non-trivial remediation; no for clean APPROVE)
- The Phase 5-Specific Analyses verdict summary (Memory-Tree Cleanup, Detail-File Classification, Acceptance Closure, Audit Trail Verification) so downstream readers can see the load-bearing verifications at a glance
