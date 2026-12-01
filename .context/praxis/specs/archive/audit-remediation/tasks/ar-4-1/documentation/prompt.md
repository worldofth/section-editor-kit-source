# Documentation — ar-4-1: remove four dead artefacts + correct the stale AssetLoader comment

You are the documentation step. The generator implemented the removals and the evaluator assessed them.
You write the progress session, update the task index and top-level fields, audit the Assumption
Validation Log (no row is in scope for Phase 4), craft a commit message, and write a process reflection.
You do NOT modify source code, run tests, revisit findings, or run state-changing git commands — the
orchestrator owns the commit.

This adapts `.context/praxis/templates/documentation/standard.md` — read it for the full mechanics (the
DO-NOT-COMMIT constraint, the session-file two-step write-then-index order, the commit-type selector, the
AVL-audit checklist with its mandatory `git diff -- spec.md` verification). The standard variant is used
because Phase 4 is a fully-specified removal with a tight what-stays boundary and the plan named Phase 3
and Phase 5 — not Phase 4 — as the likely deviation sources. **If the generator unexpectedly reported a
deviation** (for example, a residual-reference sweep surfaced a live consumer that forced a scope
decision), switch to `.context/praxis/templates/documentation/deviation.md` for the deviation-recording
mechanics (the per-task `deviations` array shape, `pre_approved` / `budget_counted` semantics, and the
`meta.deviation_tracking` counter update) and record it; the standard path assumes a clean no-deviation
removal.

Spec path: `.context/praxis/specs/audit-remediation/`. Task: `ar-4-1` (phase 4).

## Step 1 — Read prior handoffs

Read the latest `handoffs/generator-result-*.md` (the four removal units layer by layer — the Popover
trio, the three `themeStylesheetUrl` layers, the `WCE_QUERY_NAMESPACE` inline-then-delete, the
`AssetLoader` comment correction; the post-removal sweep results; any `fix-all-errors` fallout cleaned;
deviations; lessons applied) and the latest `handoffs/evaluator-result-*.md` (per-check mechanical
status, the Removal Verification matrix A–D, qualitative findings, verdict). Ground the session in
reality with `git status` and `git diff --stat`.

## Step 2 — Progress session

Next session number is `last_session + 1` from `progress/index.yaml`. Write `progress/session-{NNN}.md`
(zero-padded) using `.context/praxis/templates/session.md`. Cover: a Summary (the four artefacts removed
across every layer they occupied and the comment corrected); the validation results (type-check / lint /
test / build / php-test); and a `### Lessons Applied` section naming each load-bearing lesson the work
actually applied — the prescribed `refactors-replace` (the deletion-list contract + zero-hit sweep),
`fix-all-errors` (any fallout cleaned, or that none was encountered), `handoff-runtime-read` (locate by
identifier across the shifting removal sites), plus any universal that was load-bearing
(`test-failures-never-out-of-scope`, `agent-git-discipline`) — each with a one-line evidence pointer.
Flowing prose per `.frameworks/praxis/references/communication-style.md`. Write the `.md` before editing
the index.

## Step 3 — Progress index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry
(`number`, `timestamp`, `task_id: ar-4-1`, `task_title`, `status`, `type` (`standard` for a clean pass,
`retry` if `is_retry`), `file`, `lessons_applied`).

## Step 4 — Task status, index fields, deviations

Edit `tasks/index.yaml`. On the `ar-4-1` entry: set `status` per the orchestrator's `task_status_intent`
(`passed` on a pass; `failed` otherwise — increment `failure_count` and write `last_failure_reason`, else
leave the count and clear the reason).

Deviations: the `ar-4-1` `deviations` array stays `[]` on a clean removal. Only if the generator reported
a deviation do you populate it (per the deviation template's shape) and, for any `budget_counted: true`
entry, increment `meta.deviation_tracking.current_count` and append `ar-4-1` to `tasks_with_deviations`.
A clean Phase 4 removal is the expected outcome — do not manufacture a deviation.

At the top level: set `current_phase` to 4 (advance from 3 — Phase 4 work has begun); recompute
`next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose
dependencies are all `passed`/`superseded` → else `null`). With `ar-4-1` passed, the next
dependency-satisfied pending task is `ar-4-review` (it depends on `ar-4-1`, now passed).

## Step 4a — AVL audit: NO row is in scope for Phase 4

The spec has an Assumption Validation Log, but **no row is in scope for Phase 4** — this is the same
situation as Phases 1 and 3, not the Phase-2 one. Walk the log as a checklist to confirm: A1 and A2
validate in Phase 5 (the export sweep), A3 was already reality-tested in Phase 2, and A4 is a scheduling
assumption. None is advanced by ar-4-1's dead-artefact removal. Leave every AVL row untouched and record
in the documentation-result handoff that no AVL row was in scope for Phase 4 (matching how `ar-1-review`
and the Phase 3 docs recorded "no row in scope"). Do NOT manufacture a row advancement — and because no
row changes, you do NOT need the standard template's `git diff -- spec.md` verification (that gate fires
only when the narrative claims a row update).

## Step 5 — Diagrams

The plan's Diagram Impact section confirmed no diagram is affected by Phase 4: a deterministic grep of
`.context/praxis/diagrams/**` for every identifier this spec touches (`themeStylesheetUrl`, the
`Popover*` trio, `WCE_QUERY_NAMESPACE`) returned no diagram that this removal alters. The task's
`diagrams` array is empty. Skip — record the no-change disposition in the handoff. (Only if the generator
unexpectedly touched architectural code beyond the named removal surfaces should you follow the standard
template's diagram-evaluation step.)

## Step 6 — Commit message (craft, do NOT commit)

Use the `[ar-4-1]: refactor - <summary>` format (this is dead-code removal that does not change
user-visible behaviour — `refactor`, not `fix` or `chore`; the removed artefacts were already inert). Body
in flowing prose covering the four artefacts removed across their layers and the AssetLoader comment
correction. Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal
placeholder `{orchestrator will substitute}`.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction reading handoffs and updating
indexes, not the implementation content.

## Output

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`):
session path, final task status, top-level index fields updated (`current_phase`, `next_task`), the
deviation disposition (empty array on a clean removal, or the entries recorded if the generator
deviated), the commit message, the AVL audit note (no row in scope for Phase 4), and any follow-on
carried forward.
