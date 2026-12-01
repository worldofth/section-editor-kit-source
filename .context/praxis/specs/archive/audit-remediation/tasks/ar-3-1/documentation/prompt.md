# Documentation — ar-3-1: two sectionPath types + PreviewFailure fields + populated parity case

You are the documentation step. The generator implemented the cross-language refactor and the
evaluator assessed it. You write the progress session, update the task index and top-level fields,
audit the Assumption Validation Log, record deviations, craft a commit message, and write a process
reflection. You do NOT modify source code, run tests, revisit findings, or run state-changing git
commands — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/deviation.md` — read it for the full
deviation-recording mechanics (the per-task `deviations` array shape, the `pre_approved` /
`budget_counted` semantics, the meta-counter update, the cross-language deviation-shape checklist, and
the mechanical `rg '^\s*deviations: \[\]'` verification). The deviation variant is used because this
phase is the spec's highest-risk and the plan named it the single most likely deviation source — at
minimum the PHP-runner `$sectionPath` parameter addition (a scope item beyond the plan's file list) is
expected. If the generator reported NO deviations at all, populate the deviation sections as "none"
and use the standard session shape — the deviation variant degrades cleanly.

Spec path: `.context/praxis/specs/audit-remediation/`. Task: `ar-3-1` (phase 3).

## Step 1 — Read prior handoffs

Read the latest `handoffs/generator-result-*.md` (the two type names and where each replaced
`Path`/inline; the PreviewFailure additions; the populated case and its `[handle, id]` value; the
PHP-runner param mirror; the two test-harness threadings; the "what stays" `Path` set left untouched;
deviations; lessons applied) and the latest `handoffs/evaluator-result-*.md` (per-check status, the
Cross-Source Parity Audit matrix, qualitative findings, verdict). Ground the session in reality with
`git status` and `git diff --stat`.

## Step 2 — Progress session

Next session number is `last_session + 1` from `progress/index.yaml`. Write `progress/session-{NNN}.md`
(zero-padded) using `.context/praxis/templates/session.md`. Cover: a Summary (the two distinctly-named
types and the failure-shape sites they replaced; the PreviewFailure key-set mirror; the populated
parity case driven through both runners; the PHP-runner param mirror; the verdict); the validation
results (type-check / lint / test / build / php-test); a `### Lessons Applied` section naming **every**
load-bearing lesson the code actually applied — the prescribed `cross-source-schema-parity`,
`refactors-replace`, `handoff-runtime-read`, `fixture-isolation-for-round-trip-tests`, plus any
universal that was load-bearing (`test-failures-never-out-of-scope`, `fix-all-errors`,
`agent-git-discipline`) — each with a one-line evidence pointer; and, since the generator deviated,
the `### Deviations from Plan` and `### Disposition Shifts` sections. Flowing prose per
`.frameworks/praxis/references/communication-style.md`. Write the `.md` before editing the index.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry
(`number`, `timestamp`, `task_id: ar-3-1`, `task_title`, `status`, `type` (`deviation` if the
generator deviated, else `implementation`), `file`, `lessons_applied`).

## Step 4 — Task status, index fields, and deviations

Edit `tasks/index.yaml`. On the `ar-3-1` entry: set `status` per the orchestrator's
`task_status_intent` (`passed` on a pass; `failed` otherwise — increment `failure_count` and write
`last_failure_reason`, else leave the count and clear the reason).

Record each generator-reported deviation in the entry's `deviations` array using the canonical shape:

- **The PHP-runner `$sectionPath` parameter addition** is `pre_approved: true`, `budget_counted: false`
  — the plan explicitly predicted Phase 3 would surface "a consumer the exploration did not surface"
  and the populated case structurally requires the PHP-runner mirror; it is a planner-anticipated scope
  item, not a runtime-discovered budget divergence. Give it a `rationale` noting the plan's prediction
  and that `Runner.php` was not in the plan's file list. (This mirrors the cross-language deviation
  shapes in `documentation/deviation.md` — a runner-side change required for cross-runner parity.)
- **Any OTHER deviation** the generator reports (a further consumer the rename touched; a
  strict-comparator fixture-order correction the PHP `assertSame` forced; a placement choice for the
  two new types) is `budget_counted: true` unless it too was pre-approved — judge from the generator's
  framing.

For `budget_counted: true` entries, increment `meta.deviation_tracking.current_count` by the count of
budget-counted entries and add `ar-3-1` to `tasks_with_deviations`. Run the mechanical check
(`rg '^\s*deviations: \[\]' tasks/index.yaml`) and confirm `ar-3-1` is NOT in the output (the entry's
array must be populated, since at least the PHP-runner deviation exists). Walk each `D{n}` in the
generator handoff and confirm a corresponding task-level entry.

At the top level: `current_phase` is already 3 (leave it, or advance to 3 if lower); recompute
`next_task` by the priority order — with `ar-3-1` passed, the next pending dependency-satisfied task is
`ar-3-review` (it depends on `ar-3-1`, now passed).

## Step 4a — AVL audit: NO row is in scope for Phase 3

The spec has an Assumption Validation Log, but **no row is in scope for Phase 3** — this is the
Phase-1 situation, not the Phase-2 one. Walk the log as a checklist to confirm: A1 and A2 validate in
Phase 5 (the export sweep), A3 was already reality-tested in Phase 2 (`ar-2-1` / `ar-2-review`), and A4
is a scheduling assumption. None is advanced by ar-3-1's type-hygiene work. Leave every AVL row
untouched and record in the documentation-result handoff that no AVL row was in scope for Phase 3
(citing this as the inverse of Phase 2, matching how `ar-1-review` recorded "no row in scope"). Do NOT
manufacture a row advancement.

## Step 5 — Diagrams

The plan's Diagram Impact section confirmed no diagram is affected by Phase 3: a deterministic grep of
`.context/praxis/diagrams/**` for every Phase 3 identifier (`sectionPath`, `PreviewFailure`,
`SectionDescent`) returned no diagram that this type-hygiene change alters (the one diagram hit,
`overall-architecture.md`, concerns `ShortcodeField`/`useRegisteredShortcodes` registry membership,
which Phase 3 does not touch). The task's `diagrams` array is empty. Skip — record the no-change
disposition in the handoff. (Only if the generator unexpectedly touched architectural code beyond the
named surfaces should you follow the deviation template's diagram-evaluation step.)

## Step 6 — Commit message (craft, do NOT commit)

Use the `[ar-3-1]: refactor - <summary>` format (this is a type refactor plus a strengthened parity
net). Body in flowing prose covering the two distinctly-named types and the failure-shape sites they
replaced, the PreviewFailure key-set mirror, the populated parity case across both runners, and the
PHP-runner param deviation with its rationale. Keep the first line under 72 characters. Leave the
Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading handoffs and updating
indexes, not the implementation content.

## Output

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`):
session path, final task status, top-level index fields updated (`current_phase`, `next_task`), the
deviation entries recorded (with `pre_approved` / `budget_counted` per entry and the meta-counter
delta), the commit message, the AVL audit note (no row in scope for Phase 3), and any follow-on
carried forward.
