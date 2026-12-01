# Documentation — lpl-3-1: Rewrite preview.ts as set-based mutations with the lifecycle contract

You are the documentation step in the lpl-3-1 task pipeline. This prompt adapts
`.context/praxis/templates/documentation/deviation.md` — the task carried real design latitude
(temp-wrapper mechanics, tracked-id seeding, batching) and the generator MAY have recorded
deviations; if the generator handoff reports none, follow the standard flow and simply skip the
deviation-recording steps. Your job:

1. Write a progress session recording what happened
2. Update the progress index
3. Update the task status in the task index
4. Record any deviations at task and meta levels
5. Run the Assumption Validation Log audit
6. Evaluate the associated diagram
7. Craft a commit message
8. Write a process reflection and report results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — hard constraint

You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The
orchestrator owns the commit; your commit message goes back as the `commit_message` field of the
documentation-result handoff. Read-only git (`git status`, `git diff`, `git diff --stat`,
`git log`) is allowed and encouraged — ground the session in the actual filesystem state.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-3-1`), `task_title`,
`task_complexity` (4hr), `generator_summary`, `deviation_details` (if any), `evaluator_results`,
`overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons`
(`refactors-replace`, `section-callsites-must-mirror-reconciliations-recursive-descent`,
`handoff-runtime-read`, `string-rename-breaks-value-asserting-e2e-specs`,
`playwright-concurrent-dispatch-shared-docker-race`), and `diagrams`
(`preview/live-update-cycle.md`).

## Step 1: Write the progress session file

Next session number = `last_session + 1`; write
`{spec_path}/progress/session-{NNN}.md` (zero-padded). Use the deviation session variant from
`.context/praxis/templates/session.md` when deviations were reported, the standard variant
otherwise. Ground the entry via `git status` and `git diff --stat`.

These facts are load-bearing for downstream readers and MUST appear in the session prose, because
lpl-4-1's task authoring and lpl-5-1's theme-author guide read them: the shipped lifecycle
contract as the generator handoff states it — the `window.sekInit(container)` /
`window.sekDestroy(container)` signatures, the container being a temporary in-place wrapper on
both sides, the `sek:init`/`sek:destroy` CustomEvents (`detail.container`, bubbling), the batch
ordering (all destroys → all inserts → all inits, `post-load` once per mutating batch when jQuery
is present), the reorder-does-not-re-init rule, the tracked-id removal scoping (seeded from
container direct children, grown from message ids; unknown anchors never removed), and the
fragments `warnings` array now being consumed as console warnings.

Include a `### Lessons Applied` section listing every load-bearing lesson — the five prescribed
ones plus any universal lessons visibly applied (e.g. `test-failures-never-out-of-scope`,
`agent-git-discipline`) — each with a one-line evidence pointer.

## Step 2: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`,
append the session entry (`task_id: lpl-3-1`, `type: standard | retry | deviation` as
appropriate, `lessons_applied` with genuinely applied ids). Write the `.md` first, then Edit the
index.

## Step 3: Update task status and index fields

Read `{spec_path}/tasks/index.yaml` and update: the `lpl-3-1` entry's `status`
(`passed`/`failed` per `overall_status`, honouring any `task_status_intent`), `failure_count` and
`last_failure_reason` per the standard rules; top-level `current_phase` (3 is already current —
leave) and `next_task` (on a pass, the next pending task with satisfied dependencies is
`lpl-3-2`).

## Step 3a: Assumption Validation Log audit

`spec.md` HAS an Assumption Validation Log (A1–A9). Walk it as an explicit checklist and apply
these MECHANICAL per-row rules — each row's action is decided by a condition you can read
directly off the handoffs, not by open-ended judgment:

- **A1** (single-root norm; multi-root via marker-on-each-root + set-based ops): do NOT change
  `Current Status` — the row's method is "Phase 3 Vitest multi-root cases + Phase 4 road test"
  and the AVL lifecycle has no partial state. Record in the handoff's audit notes: "Phase 3 half
  satisfied (Vitest multi-root cases across all four mutation paths pass, per generator/evaluator
  handoffs); status remains Pending until the Phase 4 road test."
- **A5** (global children need no anchors; `''` + tracked-id removal closes the hazard): IF the
  evaluator's Vitest gate passed AND the generator handoff lists the tracked-id removal-scoping
  tests (unknown anchors survive every mutation path) among the coverage it added, THEN Edit the
  row: `Current Status` → `Confirmed`, `Validated When` → `Phase 2 (lpl-2-1) + Phase 3 (lpl-3-1)`,
  `Validation Method` → "PHPUnit `''`-recursion tests (lpl-2-1) + Vitest tracked-id removal
  scoping (lpl-3-1)", `Outcome` → one sentence citing that resolved global children carry no
  anchors and the client removes only tracked ids, making the removal hazard structurally
  impossible. OTHERWISE leave the row unchanged and note why in the handoff.
- **A9** (value-asserting e2e specs survive the shape change): IF the evaluator's Playwright
  re-run of `spot-check-live-preview-fragment-update.spec.ts` passed WITHOUT spec edits, THEN
  Edit the row: `Current Status` → `Confirmed`, `Validated When` →
  `Phase 2 (lpl-2-2) + Phase 3 (lpl-3-1)`, `Validation Method` → "sequential Playwright re-runs
  (all four specs in lpl-2-2; postMessage spot-check in lpl-3-1)", `Outcome` → all specs passed
  unedited across both phases. IF the spec needed edits to pass, set `Current Status` → `Refined`
  instead and name the edit in the Outcome cell. IF the re-run failed, leave the row (the task is
  not passing anyway).
- **A2, A3, A4, A6, A7, A8**: NO new evidence from this task — leave them unchanged and state the
  per-row disposition explicitly ("no row-closing evidence this task") rather than skipping
  silently. A8 is lpl-3-2's row; do not pre-empt it.

After any row edit, run `git diff -- {spec_path}/spec.md` and confirm non-empty hunks — a
narrated update without a real edit is the known failure mode.

## Step 4: Record deviations (conditional)

If the generator reported deviations, record each in the `lpl-3-1` entry's `deviations` array
(canonical shape: `description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`)
and update `meta.deviation_tracking` (increment `current_count` by the number of
`budget_counted: true` entries; append the task id to `tasks_with_deviations`). Note: the three
pre-pinned design decisions (tracked-id seeding + growth, `:scope` direct-child addressing,
element-only set membership) were settled at task-creation time with maker approval — if the
generator implemented them as briefed they are NOT deviations at all; only record them if the
generator departed from the pre-pinned shape. Run the mechanical check afterwards:
`rg '^\s*deviations: \[\]' {spec_path}/tasks/index.yaml` must not list a task whose meta counter
you incremented.

## Step 5: Evaluate the diagram

`.context/praxis/diagrams/preview/live-update-cycle.md` is already flagged `outdated` (lpl-2-1
flagged it; refresh is scheduled in lpl-5-1 — do NOT attempt the rewrite yourself). This task
invalidates it further (set-based mutations, lifecycle batches). Read the diagram's frontmatter:
IF its outdated-reason does not yet mention the client-side rewrite, invoke
`/mermaid-diagram update-status .context/praxis/diagrams/preview/live-update-cycle.md outdated "Code changed in tasks lpl-2-1 (fragment wrapper removed, detection-with-fallback + warnings payload) and lpl-3-1 (set-based mutations, tracked-id removal, sekInit/sekDestroy lifecycle batches); refresh scheduled in lpl-5-1"`.
IF the reason already covers both tasks, record a no-op disposition in your handoff instead.
IF the `/mermaid-diagram` skill does not resolve in your environment (the phase-2 documentation
step hit exactly this and fell back), edit the diagram file's frontmatter directly — set the same
combined outdated-reason wording on its status field — and note the fallback in your handoff.

## Step 6: Craft the commit message

Format `[lpl-3-1]: feat - <summary>` — `feat` because the task ships the public theme-JS
lifecycle contract (`sekInit`/`sekDestroy`, `sek:init`/`sek:destroy`, `post-load` rider) alongside
the set-based client rewrite. Keep the first line under 72 characters; describe the set-based
model, the tracked-id removal scoping, the lifecycle batching, and the warnings consumption in
flowing prose; note any deviation and its rationale. End with the literal placeholder line:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Step 7: Process reflection

Write `{spec_path}/tasks/lpl-3-1/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

## Output format

Return your results using the documentation result handoff format defined in
`.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` is `null` (not an
audit task).
