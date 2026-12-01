# Documentation Prompt — mwpr-review-full

You are the documentation step for the **full-spec review** task. Review tasks have a different pipeline shape than implementation tasks. Adapted from `templates/documentation/review.md`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step after you return.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-review-full`
- `task_title`: "Full-spec review"
- `task_complexity`: `2hr`
- `review_handoff`: `tasks/mwpr-review-full/handoffs/review-result.md` (the full-spec review report at `reviews/full-spec-review.md`)
- `human_decision_handoff`: `tasks/mwpr-review-full/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/mwpr-review-full/handoffs/review-fix-result.md` (absent for APPROVE path; present for REQUEST_CHANGES path)
- `task_status_intent`: orchestrator-passed object:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `full-spec-review`
- `phase_number`: absent (full-spec review covers all phases)
- `lessons_applied`: lessons cited by review-fix (if it ran)

## How to Work

### Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, lesson recommendations, template catalogue recommendations, and the four Phase 999-Specific Analyses appendix verdicts (Cross-Grep Residue Verification, Acceptance-Criteria Closure Table summary, Deviation-Budget Retrospective verdict, Not-Git-Tracked Audit Trail Continuity verdict).
- **From the human-decision handoff**: per-decision verdicts (APPROVE/REQUEST_CHANGES/BLOCK for code; per-recommendation verdicts for lessons and templates).
- **From the review-fix handoff (if present)**: findings actually fixed, deferred items, lesson and template changes applied (especially the new `docker-layout-drift-retrospective` lesson if it was authored), validation results, recommend-re-review verdict.

Do not paraphrase into a lossy summary; capture concrete decisions and outcomes including severity counts, deferred items, and any wave split.

### Step 2 — Write the Progress Session

Determine the next session number: `last_session + 1`. Write the session `.md` file to:

```
.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/session-{NNN}.md
```

(zero-padded to 3 digits)

Use `.context/praxis/templates/session.md` as the structural starting point. Populate with full-spec-review-specific content:

- **Summary**: 1–2 sentences capturing the verdict, whether remediation was applied, and whether the spec is now ready to close via `mwpr-final`.
- **Review findings**: organize by severity as in the review report. State per finding: fixed / deferred / skipped (with reason).
- **Phase 999-Specific Analyses results**: copy the four appendix verdicts:
  - Cross-Grep Residue Verification (live hits in non-audit-trail locations, or "clean")
  - Acceptance-Criteria Closure Table summary (MET / STRUCTURALLY-MET-RUNTIME-PENDING / NOT-MET counts)
  - Deviation-Budget Retrospective (whether the docker-layout-drift signal was captured in an actionable lesson or template note, or deferred)
  - Not-Git-Tracked Audit Trail Continuity (whether the Phase 5 discipline survived through to mwpr-review-full)
- **Human decisions**: what the human approved/modified/skipped for code findings, lesson recommendations, template catalogue updates.
- **Remediation applied** (if review-fix ran): what was actually changed, grouped by area (code fixes, lessons added/updated, templates updated, composition-diagram sync). Cite specific file paths.
- **Deferrals**: any findings deferred to future specs or follow-on tasks. State where the deferral is recorded.
- **Follow-on tasks suggested**: any work flagged but not executed.
- **Lessons applied**: lessons cited by review-fix as influencing its approach. If a new `docker-layout-drift-retrospective` lesson was authored, name it here too.
- **Validation**: final test counts, type-check, lint, build results.

Write as clear flowing prose with complete sentences. Use markdown tables where genuinely clearer (findings tables with severity columns; the acceptance-criteria closure summary table).

### Step 3 — Update the Progress Index

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-review-full
    task_title: "Full-spec review"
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

**Task-level fields** (for the `mwpr-review-full` entry):

1. `status`: set based on `task_status_intent.status` — `passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings.
2. `failure_count`: increment by 1 if failed; leave unchanged if passed.
3. `last_failure_reason`: brief reason if failed; clear to empty if passed.
4. `lessons` (on the task entry): append any lesson IDs the review-fix step cited as applied.

**Top-level index fields**:

5. `current_phase`: `mwpr-review-full` is in phase 999. If 999 > existing `current_phase`, set to 999. Phase 999 is the closing-tasks phase — only `mwpr-review-full` and `mwpr-final` live here.
6. `next_task`: recompute via priority order. After `mwpr-review-full` passes, the next task is `mwpr-final` (phase 999, depends on mwpr-review-full).

If `mwpr-review-full` fails (BLOCK), `next_task` should remain `mwpr-review-full` as a retry candidate (it has `failure_count < 3`), OR the orchestrator may route to a remediation flow per spec convention. Defer to the recorded `task_status_intent`.

### Step 5 — Diagrams

The task's `diagrams` array is `[]`. Skip this step. (If review-fix happened to touch architecture-bearing files via a Section 3 catalogue recommendation that affected diagram-bearing templates, evaluate per the standard procedure — but the full-spec review's surface is markdown only for any inline-applied catalogue update.)

### Step 6 — Update meta.deviation_tracking (if applicable)

If review-fix authored a new lesson capturing the docker-layout-drift retrospective, the spec's `meta.deviation_tracking` block in `tasks/index.yaml` may benefit from a `notes` extension naming the new lesson. This is a soft step — not required if `convention` already captures the iteration-scope-vs-plan-scope distinction adequately. If you do add a note, keep it brief: a single line citing the new lesson ID.

### Step 7 — Craft the Commit Message

Most full-spec-review flows will have review-fix (if it ran) commit its changes as wave commits before the documentation step runs. Your commit covers only the documentation artefacts: the new session file, the updated progress index, the updated task index, the review report, and the handoff artefacts. Do not re-commit code/template changes that are already in the history.

For APPROVE (clean):

```
[mwpr-review-full]: chore - Mark full-spec review passed, record session-NNN

Close out the mwpr-review-full task with the demolition arc verified
clean across all five phases. Update the task index to status=passed,
advance current_phase to 999, and set next_task to mwpr-final.
Register a session-NNN progress entry covering the review verdict,
human decisions, and Phase 999-Specific Analyses results (cross-grep
residue, acceptance-criteria closure, deviation-budget retrospective,
not-git-tracked audit-trail continuity).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful remediation:

```
[mwpr-review-full]: chore - Mark full-spec review passed (post-fix), record session-NNN
```

For BLOCK or unresolved REQUEST_CHANGES:

```
[mwpr-review-full]: chore - Mark full-spec review failed (blocked), record session-NNN
```

Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal placeholder.

### Step 8 — Process Reflection

Write a brief process reflection to `tasks/mwpr-review-full/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns encountered while reading the prior handoffs (especially the cross-phase aggregation of task-creation-result handoffs and progress sessions) and updating the indexes. Do not describe the review content.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (passed/failed)
- Top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Any follow-on tasks carried forward
- Whether a re-review is recommended (yes for REQUEST_CHANGES with non-trivial remediation; no for clean APPROVE)
- The Phase 999-Specific Analyses verdict summary (Cross-Grep Residue, Acceptance-Criteria Closure, Deviation-Budget Retrospective, Not-Git-Tracked Audit Trail Continuity) so downstream readers — including `mwpr-final`'s generator — can see the load-bearing closure verifications at a glance without re-reading the full review report
