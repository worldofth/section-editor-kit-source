# Documentation — ar-5-2: narrow over-scoped type-only exports + author the TS-export lesson

You are the documentation step. The generator narrowed the confirmed over-scoped type-only exports and
authored the TS-export-discipline lesson; the evaluator assessed the change. You write the progress
session, update the task index and top-level fields, record any deviation, note that no AVL row is in
scope for `ar-5-2`, craft a commit message, and write a process reflection. You do NOT modify source code,
run tests, revisit findings, or run state-changing git commands — the orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/deviation.md` — read it for the deviation-recording
mechanics (the per-task `deviations` array shape, `pre_approved` / `budget_counted` semantics, the
`meta.deviation_tracking` counter update and its mechanical verification), the AVL-audit checklist, and
the session/index two-step write-then-index order. The deviation variant is used because the actionable
set was predecessor-and-review-determined and the `out-of-scope-validation` escalation path (a symbol
refused and surfaced to the human) is a deviation-shaped outcome.

Spec path: `.context/praxis/specs/audit-remediation/`. Task: `ar-5-2` (phase 5).

## Step 1 — Read prior handoffs

Read the latest `handoffs/generator-result-*.md` (the symbols narrowed — or the empty-set outcome — the
authored lesson id/weight/category, any escalated out-of-scope blocker, lessons applied) and the latest
`handoffs/evaluator-result-*.md` (per-check mechanical status, the Scope Containment & Lesson Registration
matrix A–C, qualitative findings, verdict). Ground the session with `git status` and `git diff --stat`.

## Step 2 — Progress session

Next session number is `last_session + 1` from `progress/index.yaml`. Write `progress/session-{NNN}.md`
(zero-padded) using `.context/praxis/templates/session.md`. Include the `### Deviations from Plan` and
`### Disposition Shifts` sections (state "none" explicitly against the plan's expectation if the narrowing
landed clean). Cover: a Summary (which symbols were narrowed and how many, or the empty-set outcome; the
new lesson authored); the validation results (type-check / lint / build); and a `### Lessons Applied`
section naming each load-bearing lesson with a one-line evidence pointer — the prescribed
`out-of-scope-validation` (any symbol refused and escalated, or that none needed escalating),
`test-failures-never-out-of-scope` (gates green, any fallout fixed), `premium-suite-default-test` (build
exercises premium tree-shaking), plus any universal that was load-bearing (`refactors-replace` if the
narrowing removed a re-export surface, `agent-git-discipline`). Flowing prose per
`.frameworks/praxis/references/communication-style.md`. Write the `.md` before editing the index.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry
(`number`, `timestamp`, `task_id: ar-5-2`, `task_title`, `status`, `type` (`deviation` if a deviation was
recorded, else `standard`), `file`, `lessons_applied`). Note the authored TS-export lesson in
`lessons_applied` only if the generator cited it as APPLIED to the work (it was authored, so cite the
lessons the narrowing itself applied; the new lesson's authorship is captured in the session prose).

## Step 4 — Task status, index fields, deviations

Edit `tasks/index.yaml`. On the `ar-5-2` entry: set `status` per the orchestrator's `task_status_intent`
(`passed` on a pass; `failed` otherwise — increment `failure_count` and write `last_failure_reason`, else
leave the count and clear the reason).

Deviations: if the generator escalated a symbol as an out-of-scope blocker (it turned out to be
dynamically / feature-flag reached, or narrowing it would have touched a non-goal), record it in the
`ar-5-2` `deviations` array. An escalation the generator discovered at edit time is a runtime divergence
→ `pre_approved: false, budget_counted: true`, which increments `meta.deviation_tracking.current_count` by
the number of such entries and adds `ar-5-2` to `tasks_with_deviations`. A clean narrowing (or an empty
confirmed-actionable set) leaves the array `[]`. Run the deviation template's mechanical verification
(`rg '^\s*deviations: \[\]' tasks/index.yaml` — the task must not appear if you populated its array). Do
not manufacture a deviation.

At the top level: `current_phase` is already 5 (leave it; do not lower it). Recompute `next_task` by the
priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all
`passed`/`superseded` → else `null`). With `ar-5-2` passed and `ar-5-1` already passed, the next
dependency-satisfied pending task is `ar-5-review` (it depends on `ar-5-1` and `ar-5-2`, both now passed).

## Step 4a — AVL audit: NO row is in scope for ar-5-2

Assumptions A1 and A2 were validated by `ar-5-1`'s dual-build sweep (the verdict table), not by the
narrowing edits — so **no AVL row is in scope for `ar-5-2`**. Walk the log as a checklist to confirm A1/A2
already carry their `Phase 5 (ar-5-1)` validation and that ar-5-2's edits advance no row (A3 was Phase 2,
A4 is scheduling). Leave every AVL row untouched and record a one-line note in the documentation-result
handoff that no row was in scope for `ar-5-2` (the validation happened in `ar-5-1`). Because no row
changes, you do NOT need the `git diff -- spec.md` verification. Do NOT manufacture a row advancement.

## Step 5 — Diagrams

The task's `diagrams` array is empty; the plan's Diagram Impact section confirmed no diagram is affected
by Phase 5. Skip — record the no-change disposition in the handoff.

## Step 6 — Commit message (craft, do NOT commit)

Use `[ar-5-2]: refactor - <summary>` if the deliverable narrowed exports (visibility narrowing is a
refactor), or `[ar-5-2]: chore - <summary>` if the confirmed-actionable set was empty and the task only
authored the lesson. Body in flowing prose covering the symbols narrowed (or the empty-set outcome), the
TS-export-discipline lesson authored, and any escalation. Keep the first line under 72 characters. Leave
the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading handoffs and updating
indexes, not the implementation content.

## Output

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`):
session path, final task status, top-level index fields updated (`current_phase`, `next_task`), the
deviation disposition (the escalation entry if recorded, else empty array), the commit message, the AVL
audit note (no row in scope for `ar-5-2`; A1/A2 were advanced by `ar-5-1`), and any follow-on carried
forward.
