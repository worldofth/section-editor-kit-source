# Documentation — bsh-final: Spec completion (boundary-safety-hardening)

You are the documentation step for `bsh-final`, the spec-closure task. The generator made the two index
edits (removed `boundary-safety-hardening` from `active.yaml`, added it to `completed.yaml`) and the
evaluator confirmed them. Record the outcome: a progress session, the task-status update that closes the
spec, a commit message, and a process reflection. You do not modify source, run tests, make implementation
decisions, or run any state-changing git command (the orchestrator owns commits; read-only `git
status`/`git diff` is encouraged to ground your entry).

This adapts `templates/documentation/standard.md` (no deviation expected — a well-specified mechanical
edit).

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/boundary-safety-hardening`), `task_id` (`bsh-final`), `task_title`
(`Spec completion — remove from active, add to completed`), `task_complexity` (15min),
`generator_summary`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`
(empty — the task prescribes no lessons), `prescribed_lessons` (empty), `diagrams` (empty).

## Step 1 — Write the progress session

Next session number = `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (zero-padded;
never `/tmp/`) using `.context/praxis/templates/session.md`. Ground it with `git status` and `git diff
--stat`. Summary: the spec is complete; `boundary-safety-hardening` removed from `active.yaml` and added to
`completed.yaml` with `completed: 2026-06-29`. Note the two files changed and that this is the spec's final
task. Omit the Lessons Applied section (no lessons prescribed). Flowing prose.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`,
append an entry (`number`, `timestamp`, `task_id: bsh-final`, `task_title`, `status`, `type: standard`,
`file`, `lessons_applied: []`). Write the `.md` first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `bsh-final` entry: `status` from `overall_status`
(`passed`/`failed`); `failure_count` (+1 if failed, unchanged if passed); `last_failure_reason` (brief if
failed, cleared if passed). Top-level: `current_phase` is already `999` (set by `bsh-review-full`); leave
it. Recompute `next_task` — with `bsh-final` now `passed`, every task in the spec is `passed`, so
`next_task` → `null` (the spec is complete). Note phase 999 completion in your output.

### Step 3a — Assumption Validation Log audit (no-op for this task)

The spec's Assumption Validation Log (A1, A2, A3) was already closed to `Confirmed` by the phase work and
verified at the full-spec review (`bsh-review-full`). This task edits only the active/completed indexes and
produces no new assumption evidence. Walk the three rows as a checklist, confirm each is already
`Confirmed`, and record in your handoff's "Assumption Log audit" notes that all three were
verified-consistent with no edit. Do not edit `spec.md`.

### Step 3b — Deviation meta-counter

Skip unless this task's `deviations` array has `budget_counted: true` entries (it should not — the closure
edit is mechanical). If it is empty, make no change to `meta.deviation_tracking`.

## Step 4 — Diagrams

Skip — the `diagrams` array is empty and an index-bookkeeping edit affects no diagram.

## Step 5 — Commit message

Craft (do NOT run) a commit message in the `[bsh-final]: chore - …` form — `chore` is correct because the
deliverable is praxis spec-index housekeeping, touching no production code or tests. Suggested:

```
[bsh-final]: chore - Close boundary-safety-hardening, record session-NNN

Move boundary-safety-hardening from active.yaml to completed.yaml
(completed 2026-06-29) now that the full-spec review has passed, mark
bsh-final passed and next_task null (spec complete), and register a
session-NNN progress entry.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder. First line < 72
chars. Return the message in your handoff's `commit_message` field.

## Step 6 — Process reflection

Write `{spec_path}/tasks/bsh-final/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md`, focused on tool-call friction only.

## Output

Return per `.context/praxis/templates/handoff/documentation-result.md`: the session path, final task
status, top-level index fields updated (`current_phase` unchanged at 999, `next_task` → null), the commit
message, and the Assumption Log audit notes (all three rows verified-consistent, no edit). Note explicitly
that this is the spec's final task and the spec is now complete.
