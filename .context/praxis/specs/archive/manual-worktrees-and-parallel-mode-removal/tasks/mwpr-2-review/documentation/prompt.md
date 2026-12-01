# Documentation — mwpr-2-review

You are the documentation step for `mwpr-2-review`. The prior review steps have completed:

- **review** has produced `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-2-review.md` and the review-result handoff.
- **human-decision** has recorded the human's decisions across the three gates (code findings, lessons, template catalogue).
- **review-fix** has applied the approved remediations (or has been skipped if Decision 1 was APPROVE and Decisions 2/3 had nothing to apply).

Your job is to write the progress session, update the task index, evaluate diagrams, craft the commit message, and write a process reflection. You do not modify source code, run tests, or make remediation decisions.

## Context the orchestrator passes you

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-2-review`
- `task_title`: `Phase 2 review`
- `task_complexity`: `1hr`
- `review_handoff`: path to `.../tasks/mwpr-2-review/handoffs/review-result-{N}.md` (latest iteration)
- `human_decision_handoff`: path to `.../tasks/mwpr-2-review/handoffs/human-decision-result-{N}.md`
- `review_fix_handoff`: path to `.../tasks/mwpr-2-review/handoffs/review-fix-result-{N}.md` if that step ran (may be absent for clean APPROVE outcomes with no Decision 2 / 3 entries)
- `task_status_intent`: the orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from `progress/index.yaml`
- `review_type`: `phase-review`
- `phase_number`: `2`
- `lessons_applied`: any lessons the review-fix step applied during remediation

## Step 1: Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Extract the load-bearing facts without paraphrasing into a lossy summary:

- **From the review handoff**: overall verdict, finding counts by severity, lesson recommendations, template-catalogue recommendations, and the Phase 2-specific appendix findings (shell-script discipline, docker-layout grounding, refactor completeness, reshape pin-point parity, acceptance-criteria coverage, assumption-log audit).
- **From the human-decision handoff**: Decision 1 verdict and scope, Decision 2 per-recommendation verdicts, Decision 3 per-recommendation verdicts.
- **From the review-fix handoff (if present)**: findings actually addressed, lesson changes applied, template changes applied, validation outcome.

## Step 2: Write the progress session file

Determine the next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits).

Use the session template from `.context/praxis/templates/session.md` as a structural starting point, populating it with review-specific content:

- **Summary** — one or two sentences capturing the verdict, whether remediation was applied, and whether the phase is now clean.
- **Review findings** — organise by severity as they appeared in the report. For each finding, state whether it was fixed, deferred, or skipped. Cite the Phase 2-specific appendix sources where relevant (e.g., "M2 — Shell-Script Discipline Audit: missing `set -euo pipefail` in `cleanup.sh:1` — fixed in review-fix").
- **Human decisions** — what was approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates. Cite the three Decisions explicitly.
- **Remediation applied** — what the review-fix step actually changed, grouped by area (shell scripts, lessons index, templates). Cite file paths. If review-fix was skipped (clean APPROVE with no Decision 2/3 entries), state that and explain why no remediation was required.
- **Phase 2-specific appendix outcomes** — for each appendix section (shell-script discipline, docker-layout grounding, refactor completeness, reshape pin-point parity, acceptance-criteria coverage, assumption-log audit), record the verdict. Acceptance criteria #3, #6, #7, #13 partial-coverage status: which are structurally verified, which are deferred to the human's post-merge smoke-test.
- **Deferrals** — any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded (a note in `project-plan.md`, a new pending task, etc.).
- **Follow-on tasks suggested** — anything the review-fix step flagged but did not execute. The Phase 2 Traefik-router-for-free-site issue (if surfaced by the review) is a likely candidate for deferral to a follow-up task or note.
- **Lessons applied** — any lessons the review-fix step cited as influencing its remediation approach.
- **Validation** — final type-check / lint / test / build verdicts from the review-fix wave (or the review's own validation if no review-fix ran).

Write as flowing prose with complete sentences. Use tables or lists only where genuinely clearer (a findings-by-severity table is appropriate).

## Step 3: Update the progress index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-2-review
    task_title: "Phase 2 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [list of lesson ids the review-fix step applied]
```

Choose `type`:
- `review` for clean APPROVE where no remediation was needed.
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES, also for APPROVE + Decision 2/3 applications).

Two-step order: write the `.md` file first, then edit the index.

## Step 4: Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Find the entry for `mwpr-2-review` and update:

1. **status** — based on `task_status_intent.status`:
   - `passed` for APPROVE or successful remediation
   - `failed` for BLOCK or unresolved findings
2. **failure_count** — if failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason** — if failed, write a brief reason (e.g., "Critical finding C1 unresolved after review-fix"). If passed, clear to empty.
4. **lessons** (on the task entry) — append any lesson IDs the review-fix step cited as applied.

Top-level index fields:

5. **current_phase** — `mwpr-2-review`'s phase is 2. If `current_phase` is less than 2, update to 2. Phase boundaries are crossed when the phase review passes, so this is typically the place that advances `current_phase` after Phase 2 completes.

6. **next_task** — recompute using priority order:
   - Retry candidates first (status=failed, failure_count<3, by phase then position).
   - Then next pending task with all dependencies passed/superseded (by phase then position).
   - If none, set `next_task` to `null`.
   
   After `mwpr-2-review` passes, the next task is `mwpr-3-1` (Phase 3, depends on `mwpr-2-review`).

## Step 5: Evaluate diagrams (conditional)

Skip this step if the review-fix step did not touch code that would affect any spec diagram.

Phase 2's diagrams field is `[]` (the task has no diagrams attached). Phase 4 owns the `orchestrator-control-flow.md` demolition; Phase 2 review-fix scope is shell-script fixes that do not affect any mermaid diagram. Default action: skip this step entirely and note "no diagrams affected by review-fix scope" in your handoff.

If review-fix unexpectedly touched architectural code that affects a diagram, follow the standard impact assessment:
- **No impact**: no action.
- **Minor update needed**: invoke `/mermaid-diagram update {path} "{description}"`.
- **Major update needed**: invoke `/mermaid-diagram update-status {path} outdated "Review-fix mwpr-2-review: {brief reason}"`.

When in doubt, flag for review.

## Step 6: Craft the commit message

Reminder: you do NOT run `git commit`. You produce the message string; the orchestrator commits.

In most review-task flows, the review-fix step's wave commits already landed before you run. Your commit covers the documentation artefacts only: the new session file, the updated progress index, the updated task index, the review handoffs, and (if uncommitted) the review report file itself.

For an APPROVE outcome (no review-fix code work):

```
[mwpr-2-review]: chore - Mark Phase 2 review passed (clean), record session-NNN

Close out the mwpr-2-review task with verdict APPROVE. Phase 2 (worktree
scripts re-home and reshape) passed structural review cleanly. Update the
task index to status=passed, advance current_phase to 3 and next_task to
mwpr-3-1, and register a session-NNN progress entry covering the review
verdict, human decisions, and the Phase 2-specific appendix findings.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

For an APPROVE outcome with Decision 2 / 3 entries applied (review-fix ran for metadata only):

```
[mwpr-2-review]: chore - Mark Phase 2 review passed, record session-NNN

Close out the mwpr-2-review task. Code findings: APPROVE. Lesson and template
catalogue updates from Decisions 2/3 were applied inline by the review-fix
step; the code remediation step was skipped. Update the task index, advance
current_phase to 3 and next_task to mwpr-3-1, register session-NNN.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

For a REQUEST_CHANGES outcome with review-fix waves landed:

```
[mwpr-2-review]: chore - Mark Phase 2 review passed, record session-NNN

Close out the mwpr-2-review task now that the review-fix waves have landed.
Update the task index to status=passed with the applied lessons, advance
current_phase to 3 and next_task to mwpr-3-1, and register a session-NNN
progress entry covering the review verdict, human decisions, and remediation
scope.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

For a BLOCK outcome:

```
[mwpr-2-review]: chore - Mark Phase 2 review failed (blocked), record session-NNN

The review surfaced critical findings that block Phase 2 from passing. The
mwpr-2-1 task is marked failed and requires human intervention before the
pipeline can continue. Register session-NNN documenting the blocked state
and the specific findings to resolve.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

Use your actual model name in `Co-Authored-By`. Keep the first line under 72 characters.

## Step 7: Write process reflection

Write `{spec_path}/tasks/mwpr-2-review/handoffs/process-reflection-documentation.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path and session number.
- The final task status.
- Top-level index fields updated (`current_phase`, `next_task`).
- The commit message string.
- Phase 2-specific appendix outcomes summary.
- Acceptance-criteria coverage status (#3, #6, #7, #13: structurally verified or deferred to runtime smoke-test).
- Any follow-on tasks carried forward to later phases (e.g., a free-site Traefik wildcard router if the review surfaced it).
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation; no for clean APPROVE).
