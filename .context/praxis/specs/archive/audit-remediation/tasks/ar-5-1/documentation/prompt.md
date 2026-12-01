# Documentation — ar-5-1: dual-build export verdict table (audit, no edits)

You are the documentation step. The generator produced the export verdict table and the evaluator
assessed it. You write the progress session, update the task index and top-level fields, **advance
Assumption Validation Log rows A1 and A2** (this is the phase that validates them), record any deviation,
craft a commit message, and write a process reflection. You do NOT modify source code, run tests, revisit
findings, or run state-changing git commands — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/deviation.md` — read it for the AVL-audit checklist
(with its mandatory `git diff -- spec.md` verification when a row advances), the deviation-recording
mechanics (the per-task `deviations` array shape, `pre_approved` / `budget_counted` semantics, the
`meta.deviation_tracking` counter update and its mechanical verification), and the session/index two-step
write-then-index order. The deviation variant is used because ar-5-1 advances AVL rows **and** the plan
named the verdict table (A1/A2 may not match the sample split) as the likely deviation source.

Spec path: `.context/praxis/specs/audit-remediation/`. Task: `ar-5-1` (phase 5).

## Step 1 — Read prior handoffs

Read the latest `handoffs/generator-result-*.md` (the bucket counts, the actionable-vs-intentional
verdict, the `## Reality-Test / Assumption Notes` section with the A1/A2 verdicts and split numbers, any
deviation, lessons applied) and the latest `handoffs/evaluator-result-*.md` (Phase S / P / Q / T results,
verdict). Read the deliverable
`.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md` for the headline counts and
the confirmed-actionable subset. Ground the session with `git status` and `git diff --stat`.

## Step 2 — Progress session

Next session number is `last_session + 1` from `progress/index.yaml`. Write `progress/session-{NNN}.md`
(zero-padded) using `.context/praxis/templates/session.md`. Because this is a deviation-variant session,
include the `### Deviations from Plan` and `### Disposition Shifts` sections (even if the deviation is
"none — the split matched the sample," state that explicitly against the plan's expectation). Cover: a
Summary (the sweep ran read-only, N findings classified into the seven buckets, M confirmed actionable,
no code touched); the A1/A2 outcome (Confirmed/Refined/Invalidated with the split numbers); and a
`### Lessons Applied` section naming each load-bearing lesson with a one-line evidence pointer — the
prescribed `out-of-scope-validation` (every finding got a recorded verdict, nothing patched),
`review-fix-all-scope` (no finding skipped as "obviously intentional"), `sweep-table-in-handoff` (the
verdict table is the structured sweep), plus any universal that was load-bearing
(`test-failures-never-out-of-scope`, `agent-git-discipline`). Flowing prose per
`.frameworks/praxis/references/communication-style.md`; the verdict table's bucket counts are fine as a
small table. Write the `.md` before editing the index.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry
(`number`, `timestamp`, `task_id: ar-5-1`, `task_title`, `status`, `type` (`deviation` if a deviation was
recorded, else `standard`), `file`, `lessons_applied`).

## Step 4 — Task status, index fields, deviations

Edit `tasks/index.yaml`. On the `ar-5-1` entry: set `status` per the orchestrator's `task_status_intent`
(`passed` on a pass; `failed` otherwise — increment `failure_count` and write `last_failure_reason`, else
leave the count and clear the reason).

Deviations: if the generator reported that the actionable-vs-intentional split diverged materially from
the sample's ~half-actionable expectation (the A1/A2 refinement the plan anticipated), record it in the
`ar-5-1` `deviations` array per the deviation template's shape. This is a planner-anticipated divergence
(the plan's Deviation Budget names Phase 5's verdict table as a likely source), so
`pre_approved: true, budget_counted: false` is the appropriate shape — it is descriptive audit trail, not
a runtime scope expansion, and does NOT increment `meta.deviation_tracking.current_count`. If the split
matched the sample, the array stays `[]`. Do not manufacture a deviation; do not manufacture an absence.
Run the deviation template's mechanical verification (`rg '^\s*deviations: \[\]' tasks/index.yaml` — the
task must not appear if you populated its array).

At the top level: set `current_phase` to 5 (advance from 4 — Phase 5 work has begun); recompute
`next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose
dependencies are all `passed`/`superseded` → else `null`). With `ar-5-1` passed, the next
dependency-satisfied pending task is `ar-5-2` (it depends on `ar-5-1`, now passed).

## Step 4a — AVL audit: ADVANCE rows A1 and A2 (in scope this phase)

Unlike Phases 1, 3, and 4 (no row in scope), Phase 5 **is** the validation phase for A1 and A2 — the
spec's How-We'll-Learn section says "Phase 5's verification produces the complete dual-build per-finding
verdict table, resolving A1/A2 with evidence." Walk the Assumption Validation Log in `spec.md`:

- **A1** ("Full export sweep matches sample split (~half actionable)") and **A2** ("No feature-flag
  false-reading cluster beyond ~3–5 lazy exports"): using the generator handoff's grounded assumption
  notes and the deliverable's bucket counts, set `Current Status` to `Confirmed` / `Refined` /
  `Invalidated`, `Validated When` to `Phase 5 (ar-5-1)`, `Validation Method` to the concrete evidence
  (dual-build findReferences verdict table; N findings; M over-scoped-type-only; the actionable %), and
  `Outcome` to a one-sentence result incorporating the load-bearing counts. A `Refined`/`Invalidated`
  outcome must name what diverged from the assumption (e.g. the split was X% not ~50%).
- **A3** was reality-tested in Phase 2, **A4** is a scheduling assumption — leave both untouched.

Because you ARE editing `spec.md`'s AVL, run the standard `git diff -- spec.md` verification after the
edit to confirm exactly the A1/A2 rows changed and nothing else. Record in the documentation-result
handoff which rows advanced and to what state.

## Step 5 — Diagrams

The task's `diagrams` array is empty and the plan's Diagram Impact section confirmed no diagram is
affected by Phase 5 (the export sweep touches no architectural or stored-data shape). Skip — record the
no-change disposition in the handoff.

## Step 6 — Commit message (craft, do NOT commit)

This task produces a findings document, not a code change — use `[ar-5-1]: chore - <summary>` (an audit
deliverable + AVL advancement, no source edit). Body in flowing prose covering the sweep, the bucket
split, the A1/A2 outcome, and the confirmed-actionable subset handed to `ar-5-2`. Keep the first line
under 72 characters. Leave the Co-Authored-By line as the literal placeholder
`{orchestrator will substitute}`.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading handoffs, editing the AVL,
and updating indexes; not the audit content.

## Output

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`):
session path, final task status, top-level index fields updated (`current_phase`, `next_task`), the
deviation disposition (the A1/A2-refinement entry if recorded, else empty array), the AVL audit note
(A1/A2 advanced — to what state, with the split numbers), the commit message, and any follow-on carried
forward. Populate the optional `audit_summary` block: the deliverable's per-bucket verdict counts, the
confirmed-actionable subset for `ar-5-2`, any standing out-of-scope observations, and the inputs audited.
