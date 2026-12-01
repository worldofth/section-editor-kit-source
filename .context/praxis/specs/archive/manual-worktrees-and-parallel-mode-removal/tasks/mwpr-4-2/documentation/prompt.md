You are the documentation step for `mwpr-4-2` — the deletion of two parallel-mode-specific lesson detail files (`parallel-mode-debt.md`, `worktree-test-sync.md`), removal of their entries from the lessons index, decrement of `total_lessons` from 48 to 46, and replacement of the `parallel-mode-debt` example reference at `lessons-compliance.md:31` with `fixture-isolation-for-round-trip-tests`.

This documentation step adapts `.context/praxis/templates/documentation/standard.md` (NOT the deviation variant). The surface is narrow (four file touches with well-defined verbatim anchors) and deviation is unlikely. If a deviation surfaces at generator time (e.g., the `lessons-compliance.md:31` example reference has already been replaced by a different historical task, or a non-archive live reference to `parallel-mode-debt` surfaces in the cross-grep), the standard template's deviation section captures it without forking the template.

Your working directory is `/data/projects/wp-component-editor/`.

Read `.context/praxis/templates/documentation/standard.md` for the full schema. Apply it with the following task-specific adaptations.

## Context from the orchestrator

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-4-2`
- `task_title`: "Delete parallel-mode-debt + worktree-test-sync lessons, decrement total, fix lessons-compliance.md:31"
- `task_complexity`: `30min`
- `generator_summary`: passed via the orchestrator from the latest `handoffs/generator-result-N.md`
- `evaluator_results`: passed via the orchestrator from the latest `handoffs/evaluator-result-N.md`
- `overall_status`: `passed`
- `last_session`: passed by the orchestrator
- `is_retry`: passed by the orchestrator
- `lessons_applied`: passed by the orchestrator from the generator's `### Lessons Applied` section (expected to cite `handoff-runtime-read` with cross-task + intra-file application evidence)
- `prescribed_lessons`: `[handoff-runtime-read]` (the task's `lessons:` field in the global tasks index)
- `diagrams`: `[]` (no diagrams affected)

## DO NOT COMMIT — Hard Constraint

You MUST NOT run any state-changing git command. The orchestrator owns the commit step. Your only deliverable is the documentation handoff at `handoffs/documentation-result.md` containing the `commit_message` field.

Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`, `git show`) ARE encouraged.

## Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the **standard session template** from `.context/praxis/templates/session.md`. Required sections:

- `## Summary` — 1-2 sentences. Cite the four touches (two file deletions, two file edits), the `total_lessons: 48 → 46` decrement, and the `lessons-compliance.md:31` replacement.
- `## What Changed` — narrate each touch:
  - Touch 1: `parallel-mode-debt.md` deleted.
  - Touch 2: `worktree-test-sync.md` deleted.
  - Touch 3: `index.yaml` updated — two entry blocks removed (reverse-line order applied), `total_lessons` decremented last.
  - Touch 4: `lessons-compliance.md:31` example reference swapped from `parallel-mode-debt` to `fixture-isolation-for-round-trip-tests`.
  - Mention the cross-grep sanity gate result: 0 matches in non-archive locations.
- `## Lessons Applied` — the task prescribes `handoff-runtime-read` (weight 5, fundamental). Cite the generator's application narrative: cross-task (runtime-read of mwpr-4-1's latest passing generator-result handoff) and intra-file (reverse-order discipline within `index.yaml` keeping the `total_lessons: 48` anchor stable until the final Edit lands). If the generator's `### Lessons Applied` section is missing or omits the lesson ID, note the gap and cite where in the deliverable the lesson's application is verifiable from the generator handoff prose.
- `## Validation` — cite the eight post-edit verification commands' results from the evaluator handoff: deletion confirmations (2), `total_lessons: 46` (1), entry count = 46 (1), `parallel-mode-debt|worktree-test-sync` count in index.yaml = 0 (1), `parallel-mode-debt` in lessons-compliance.md = 0 (1), `fixture-isolation-for-round-trip-tests` in lessons-compliance.md = 1 (1), cross-grep sanity result (1). No `npm run type-check` / `lint` / `test` / `build` were run (validations: `[]`).

Write as flowing prose with complete sentences.

## Step 2: Update the Progress Index

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append the entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp at session-write time}
    task_id: mwpr-4-2
    task_title: "Delete parallel-mode-debt + worktree-test-sync lessons, decrement total, fix lessons-compliance.md:31"
    status: passed
    type: standard
    file: session-{NNN}.md
    lessons_applied: [handoff-runtime-read]
```

## Step 3: Update Task Status

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`. Edit:

**Task-level (the row matching `id: mwpr-4-2`):**

1. `status: passed`
2. `failure_count: 0` (unchanged on pass)
3. `last_failure_reason: ""` (cleared on pass)
4. `deviations:` — if the generator recorded deviations, append each. If none, leave as empty array `[]`.

**Top-level index fields:**

5. `current_phase`: leave at 4.
6. `next_task`: set to `mwpr-4-review` — Phase 4's review task whose dependencies (`mwpr-4-1`, `mwpr-4-2`) are now both `passed`.

**Meta-level deviation tracking:**

7. If deviations were recorded, increment `meta.deviation_tracking.current_count` accordingly and append `mwpr-4-2` to `meta.deviation_tracking.tasks_with_deviations` (if not already present).

## Step 4: Assumption Validation Log Audit

This task does not validate any specific row in the Assumption Validation Log; the assumptions in that log relate primarily to docker layout drift (A1-A4), the Make positional-arg idiom (A5), worktree-merge UX (A6), the work-next SKILL.md cleanness (A7 — closed by mwpr-4-1), the source-DB naming (A8), and the lint-leak fix (A9 — closed by mwpr-1-1). None describe the lessons-corpus deletion or audit-categories edit.

State explicitly in the session's `## Assumption Validation Log` section that no log row was updated by this task. This is correct behaviour, not an oversight.

## Step 5: Commit Message

Craft a commit message and place it in the `commit_message` field of your handoff:

```
[mwpr-4-2]: chore - Remove parallel-mode-debt and worktree-test-sync lessons

Deleted .context/praxis/lessons/parallel-mode-debt.md and
.context/praxis/lessons/worktree-test-sync.md. Removed their entries from
lessons/index.yaml and decremented total_lessons from 48 to 46. Replaced the
parallel-mode-debt example reference in
.frameworks/praxis/routes/audit/categories/lessons-compliance.md:31 with
fixture-isolation-for-round-trip-tests (also project-historical — cites the
fixture-corruption-via-round-trip-test incident).

Cross-grep against parallel-mode-debt|worktree-test-sync across .frameworks/
and .context/praxis/lessons/ returns 0 matches in non-archive locations.

Co-Authored-By: <model> <noreply@anthropic.com>
```

Use `chore` (not `refactor`) because the deliverable is bookkeeping — two file deletions + a count decrement + an example-reference swap, no structural restructuring.

## Step 6: Process Reflection

Write `handoffs/process-reflection-documentation.md`. Focus on:

- Whether the standard template fit (no deviation) or whether the deviation variant would have been more appropriate
- Whether the cross-grep sanity gate's result captured the surface adequately
- Any patterns suggesting template improvements for documentation prompts in lesson-deletion tasks

## Step 7: Documentation Handoff

Write `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- `session_file`: `progress/session-{NNN}.md`
- `task_id_marked_passed`: `mwpr-4-2`
- `next_task_set_to`: `mwpr-4-review`
- `deviations_recorded`: 0 or N
- `assumption_log_updates`: `[]` (no log row updated)
- `diagram_updates`: `none`
- `commit_message`: the message from Step 5

## What You Do NOT Do

- Do NOT run any state-changing git command.
- Do NOT modify source files — the generator's deliverable has already landed.
- Do NOT re-run validations — the evaluator has already produced its verdict.
- Do NOT touch the SKILL.md or diagram surface owned by mwpr-4-1.
- Do NOT touch `MEMORY.md` — that is the surface of `mwpr-5-1` (Phase 5).
