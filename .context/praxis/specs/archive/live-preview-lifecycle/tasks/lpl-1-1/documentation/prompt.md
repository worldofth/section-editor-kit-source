# Documentation — lpl-1-1: Flip live-preview flag in free build profile + manifest assertion + Yoast debounce rider coverage

You are the documentation step. The generator and evaluator have completed. You record what happened:
a progress session, task-status updates, the Assumption Validation Log audit, a commit message, and a
process reflection. You do NOT modify source code, run tests, or make implementation decisions.

This is a well-specified surgical change (a YAML flip, an assertion flip, one new test) — the standard
documentation variant applies. A deviation is unlikely; if the generator's handoff nonetheless reports
one (e.g., file-shape drift from the brief), record it faithfully in the session and the task entry's
`deviations` array, and apply the deviation-recording shape from
`.context/praxis/templates/documentation/deviation.md` Step 4 for that entry.

## DO NOT COMMIT — hard constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git
command. The orchestrator (`/praxis work-next`) owns the commit step. Your commit message goes back
in the `commit_message` field of your handoff. Read-only git (`git status`, `git diff --stat`,
`git log`) is allowed and encouraged to ground the session in reality.

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-1-1`), `task_title`,
`task_complexity` (30min), `generator_summary`, `evaluator_results`, `overall_status`, `last_session`,
`is_retry`, `lessons_applied`, `prescribed_lessons` (`config-enablement`), and `diagrams` (empty —
this task touches no diagram; the preview diagrams are invalidated by Phase 2's lpl-2-1, not by this
flag flip).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`). Write
`{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). NEVER write to `/tmp/`. Use
`.context/praxis/templates/session.md` as the structural starting point; standard variant unless the
generator reported a deviation (retry variant if `is_retry`).

Ground the entry with `git status` and `git diff --stat`. Capture: the flag flip and what it
un-tree-shakes into the free bundle; the assertion flip; the new debounce-rider test and the
resetModules/dynamic-import mechanics it needed; the full-gate validation outcome (both builds, both
suites, config lint); and the free-site browser smoke result (two-column layout + `/sek-preview/{id}/full`
iframe). Include a `### Lessons Applied` section recording whether and how `config-enablement` was
applied. Write flowing prose.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit it: increment `total_sessions`, update
`last_session`, append a session entry (`number`, `timestamp`, `task_id: lpl-1-1`, `task_title`,
`status`, `type` standard|retry, `file`, `lessons_applied` with the genuinely-applied lesson IDs).
Write the `.md` file first, then edit the index. The index already exists at
`{spec_path}/progress/index.yaml` (scaffolded at spec creation) — Edit it, do not recreate it.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `lpl-1-1` entry: `status` (passed|failed from
`overall_status`); `failure_count` (+1 if failed, unchanged if passed); `last_failure_reason` (brief
reason if failed, cleared if passed); the `deviations` array (record any deviation the generator
reported). Top-level: `current_phase` stays 1; recompute `next_task` per the priority order — retry
candidates (`failed`, `failure_count < 3`) → next pending task whose dependencies are all
passed/superseded → else null. On a clean pass, the next task is `lpl-1-review` (it depends only on
`lpl-1-1`).

### Step 3a — Assumption Validation Log audit

`spec.md` has an Assumption Validation Log (A1–A9). Walk it as a checklist, but note: NO row is
scoped to Phase 1 — every row's validation lands in Phases 2–4 (A2's repo-wide grep is Phase 2; A1,
A3, A6, A7 are the Phase 3/4 Vitest and road-test work; A8 is lpl-3-2; A9 is the Phase 2/3 e2e
re-runs). The expected outcome of this audit is an explicit no-op: record in your handoff's
Assumption Log audit notes that all nine rows correctly remain at their current status and none was
advanced by this task. If you judge otherwise, run `git diff -- {spec_path}/spec.md` after any edit
and confirm the hunk exists before declaring this step complete.

### Step 3b — Deviation meta-counter update

`tasks/index.yaml` has a `meta.deviation_tracking` block. Skip this sub-step if the task's
`deviations` array contains no `budget_counted: true` entries. Otherwise increment
`meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries and append
`lpl-1-1` to `tasks_with_deviations` if not already present.

## Step 4 — Diagrams

`diagrams` is empty for this task. Skip. (The plan assigns the preview-diagram refresh to lpl-5-1;
the diagram invalidation begins with lpl-2-1's contract inversion, not this flip.)

## Step 5 — Commit message

Craft (do NOT run) a commit message in `[lpl-1-1]: type - summary` form. The primary deliverable
enables a shipped capability in the free tier, so the type is **`feat`**. First line under 72
characters. Body in flowing prose naming the flag flip, the assertion flip, the new debounce-rider
coverage, and the accepted Yoast 500ms tightening (FR1). Leave the Co-Authored-By line as the literal
placeholder `{orchestrator will substitute}`. Return it in the `commit_message` field.

## Step 6 — Process reflection

Write `{spec_path}/tasks/lpl-1-1/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md`, focused on tool-call friction (failed
Reads/Edits, index-edit retries) — not on what you documented.

## Output format

Return per `.context/praxis/templates/handoff/documentation-result.md`: session path, final status,
top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log
audit notes (the explicit nine-row no-op), and any follow-on items. The `audit_summary` block is
`null` — this is not an audit-style task.
