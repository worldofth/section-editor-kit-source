# Documentation — sba-1-1: Rename ledger

You are the documentation step. The generator and evaluator have completed. You write the progress session, update the task index, craft a commit message, and write a process reflection. You do NOT modify source code, run tests, or run any state-changing git command (`git add`/`commit`/`push`/`reset` are forbidden — the orchestrator owns the commit). Read-only git (`git status`, `git diff`, `git diff --stat`, `git log`) is encouraged to ground the entry in reality.

Spec path: `.context/praxis/specs/sek-brand-application/`.

## Step 1 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml`. Write `.context/praxis/specs/sek-brand-application/progress/session-{NNN}.md` (zero-padded to 3 digits) using `.context/praxis/templates/session.md` as the structural starting point — retry variant if `is_retry` is true, otherwise standard. Write in flowing prose per `.frameworks/praxis/references/communication-style.md`.

Ground the entry by running `git status` and `git diff --stat`. Capture what actually happened: the ledger authored at `rename-ledger.md` (row counts per stratum, atomic-change groups flagged, keep-forever exclusions, the target-prefix collision-check verdict, any `OPEN` rows), and the evaluator outcome. Include a `### Lessons Applied` section recording how the generator applied `spec-assumption-verification` (live-grep verification of every row, third-party `cf-` verification, Decisions-Register-sourced targets).

## Step 2 — Progress index

Edit `.context/praxis/specs/sek-brand-application/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the session entry (`number`, `timestamp`, `task_id: sba-1-1`, `task_title`, `status`, `type: standard|retry`, `file`, `lessons_applied`). Write the `.md` file before editing the index so the index never points at a missing file.

## Step 3 — Task status and index fields

Edit `.context/praxis/specs/sek-brand-application/tasks/index.yaml`. On the `sba-1-1` entry: set `status` per `overall_status` (honour any `task_status_intent`); if failed, increment `failure_count` and write a brief `last_failure_reason`; if passed, leave `failure_count` and clear `last_failure_reason`. At the top level: `current_phase` stays at 1; recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded` → else `null`). With `sba-1-1` passed, the next task is `sba-1-review` (it depends only on `sba-1-1`).

## Step 3a — Assumption Validation Log audit

The spec's AVL is in scope for exactly one row: **A1** ("Single `sek` prefix absorbs all three strata without collisions"), whose validation method is "Ledger authoring + post-rename zero-grep and suite run" — this task supplies the first half of that evidence. Read the ledger's Target-prefix collision check section:

- If the check found collisions, update A1 to `Challenged` in `spec.md` with the collision list as the outcome — this is a review trigger per the spec's Review Triggers section, so also flag it prominently in your handoff.
- If the check is clean, do NOT flip A1 to `Confirmed` — the second half (post-rename zero-grep and suite run) only lands at Phase 2. Leave `Current Status` at `Pending` and record in your handoff's Assumption Log audit note that the ledger half is clean and A1 awaits Phase 2 closure.

Rows A2–A8 are out of scope for this task; note them as considered-and-skipped. If you narrate any actual `spec.md` row edit, run `git diff -- .context/praxis/specs/sek-brand-application/spec.md` and confirm the hunk exists before declaring this step complete.

## Step 3b — Deviation meta-counter

Skip unless the generator's `deviations` array has entries with `budget_counted: true`. If any exist, increment `meta.deviation_tracking.current_count` by the count and append `sba-1-1` to `tasks_with_deviations`.

## Step 4 — Diagrams

The `sba-1-1` `diagrams` array is empty. Skip.

## Step 5 — Commit message

Craft the message string (do NOT commit). The deliverable is a markdown ledger with no code changes, so the type is `docs`. Format `[sba-1-1]: docs - <summary>` (first line under 72 characters) with a flowing-prose body naming the ledger's row coverage across the three strata, the atomic-change groups, and the collision-check outcome. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`.

## Step 6 — Process reflection

Write `.context/praxis/specs/sek-brand-application/tasks/sba-1-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`: session path, final task status, top-level index fields updated, the commit message, and the Assumption Log audit note (A1 disposition). Populate the `audit_summary` block — this is an audit-style task: headline counts (total rows, rows per stratum, per assigned task, keep-forever count, `OPEN` count), the collision-check verdict, and any out-of-scope observations from the ledger.
