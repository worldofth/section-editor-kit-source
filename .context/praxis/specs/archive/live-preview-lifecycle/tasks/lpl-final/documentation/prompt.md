# Documentation — lpl-final: Spec completion (live-preview-lifecycle)

You are the documentation step of a standard task pipeline. The generator moved `live-preview-lifecycle`
from `active.yaml` to `completed.yaml` and the evaluator passed it. Your job: write the final progress
session, update the task index (this is the last task — set `next_task: null`), craft the commit message,
and write a process reflection. You do NOT modify source code, run tests, make implementation decisions,
or run any state-changing git command — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/standard.md`. Spec path:
`.context/praxis/specs/live-preview-lifecycle/`.

## Step 1 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml`. Ground the entry in
reality with `git status` and `git diff --stat` (the generator's edits are the two spec-index files).
Write `progress/session-{NNN}.md` (zero-padded, in the spec's `progress/` directory — never `/tmp/`)
using `.context/praxis/templates/session.md`, populated with:

- **Summary** — the spec is complete; `live-preview-lifecycle` moved from `active.yaml` to
  `completed.yaml`, the spec closed after a passing full-spec review, and this is the terminal task.
- **What happened** — the two index edits (live-preview-lifecycle removed from active with
  marketing-framework left in place, appended to completed with `status: completed`, the execution date,
  and the multi-phase summary), and that the spec folder was left in place (not archived), matching
  `sek-brand-application` and `audit-remediation`. Note that the completion summary records the two
  Deferred Follow-ups (the `__global_wrapper__` editor-unmount crash surviving as OPEN tracked backlog;
  the A8 `{"fragments":[]}` degradation surviving as an ACCEPTED Outcome-B disposition) — the standing
  backlog items survive into the durable cross-spec record.
- No `### Lessons Applied` section — the task's `lessons` array is empty; omit the section.

Flowing prose per `.frameworks/praxis/references/communication-style.md`. Write the `.md` before editing
the index.

## Step 2 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry (`number`,
`timestamp`, `task_id: lpl-final`, `task_title`, `status: passed`, `type: standard`,
`file: session-{NNN}.md`, `lessons_applied: []`).

## Step 3 — Task status and index fields

Edit `tasks/index.yaml`. On the `lpl-final` entry: set `status: passed`; leave `failure_count`; clear
`last_failure_reason`. At the top level: `current_phase` is already 999 (leave it). Recompute `next_task`
by the priority order — with `lpl-final` passed, every task in the spec is now `passed` or `superseded`
and there are no retry candidates, so **`next_task: null`** (the spec is complete). Confirm no other task
is `pending`/`failed-retry-eligible` before writing null.

## Step 3a — Assumption Validation Log audit

The spec has a nine-row Assumption Validation Log, so walk it as a checklist — but no row is in scope for
`lpl-final`: every AVL row was advanced by its validating phase (A1 at Phases 3+4, A2 at Phase 2 with the
lpl-5-1 completion note, A3 at Phase 4, A4 at Phase 2, A5 at Phases 2+3, A6 at Phase 4, A7 at Phases 2+4,
A8 at Phase 3, A9 at Phases 2+3) and re-affirmed terminal at the full-spec review. Confirm each row
already reads a terminal status (A2 and A8 `Refined`, the other seven `Confirmed`) and record in the
documentation-result handoff that no AVL edit was needed (which rows were considered, all already
terminal). Do NOT edit `spec.md` — a redundant edit is the trap this audit guards against in the other
direction; there is nothing to advance here.

## Step 3b — Deviation meta-counter

`lpl-final` has no `deviations` entries with `budget_counted: true` (none expected — the deliverable is a
well-specified pair of YAML edits). Skip the meta-counter update. If the generator unexpectedly recorded a
`budget_counted: true` deviation, follow `documentation/standard.md` Step 3b.

## Step 4 — Diagrams

`lpl-final`'s `diagrams` array is empty and the deliverable touches no diagrammed surface. Skip.

## Step 5 — Commit message (craft, do NOT commit)

Use the `[task-id]: type - message` format with type `chore` (spec-index housekeeping; no production code,
no tests):

```
[lpl-final]: chore - Complete live-preview-lifecycle, move to completed specs

Close out the live-preview-lifecycle spec after a passing full-spec review:
remove it from .context/praxis/specs/active.yaml (marketing-framework stays)
and append the completed entry to completed.yaml (status: completed) with a
five-phase retrospective summary covering the free-tier enablement, anchor
inversion, set-based client lifecycle, road-tested reference implementation,
and documentation phases — recording the two Deferred Follow-ups (the open
__global_wrapper__ editor-unmount crash and the accepted A8 degradation) in
the durable record. Record the terminal session-NNN and set next_task to
null. The spec folder is left in place, not archived.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder. Keep the first
line under 72 characters.

## Step 6 — Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction reading the handoffs and
updating the indexes, not what you documented.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`:
the session file path, final task status (`passed`), the top-level index fields updated
(`next_task: null`, `current_phase: 999`), the AVL audit note (no row in scope — all nine terminal), the
commit message, and the observation that this is the spec's terminal task (no re-review recommended; the
spec is closed). The `audit_summary` block is not applicable (this is not an audit-findings deliverable) —
set it null.
