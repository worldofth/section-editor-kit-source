# Documentation — lpl-2-2: Migrate every section template to `{!! $sekAttr !!}`

You are the documentation step in the lpl-2-2 task pipeline. This prompt adapts
`.context/praxis/templates/documentation/standard.md`. If the generator handoff reports a
deviation (multi-root discovery, threading-gap fix, e2e shape-assertion edit), apply the deviation
recording steps from `.context/praxis/templates/documentation/deviation.md` for Step 4 — the rest
of the flow is identical. Your job:

1. Write a progress session recording what happened
2. Update the progress index
3. Update the task status in the task index
4. Record any deviations (conditional)
5. Run the Assumption Validation Log audit
6. Craft a commit message
7. Write a process reflection and report results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — hard constraint

No `git add`, `git commit`, `git push`, or any state-changing git command — the orchestrator owns
the commit; your message returns via the handoff's `commit_message` field. Read-only git is
encouraged to ground the session in reality.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-2-2`), `task_title`,
`task_complexity` (2hr), `generator_summary`, `evaluator_results`, `overall_status`,
`last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`refactors-replace`,
`string-rename-breaks-value-asserting-e2e-specs`,
`playwright-concurrent-dispatch-shared-docker-race`), and `diagrams` (empty — Step "Evaluate
Diagrams" is skipped; the two preview diagrams were already flagged outdated by lpl-2-1's
documentation step).

## Step 1: Write the progress session file

Next session number = `last_session + 1`; write `{spec_path}/progress/session-{NNN}.md`
(zero-padded, in the spec's `progress/` directory — never `/tmp/`). Use the appropriate variant
from `.context/praxis/templates/session.md`. Ground via `git status` / `git diff --stat`.

Record for downstream (Phase 3 reads this): the migration completes the server anchor contract —
all 8 templates self-mark, the kitchen-sink double-emission is fixed, live pages are byte-clean,
preview fragments now arrive as raw template output with anchors on roots (no fallback wrappers
for migrated templates), and the four value-asserting e2e specs' pass/fail outcomes with per-spec
wall-clocks (from the evaluator handoff). Include the `### Lessons Applied` section with evidence
pointers, covering universal lessons visibly applied as well as the prescribed three.

## Step 2: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`,
append the entry (`task_id: lpl-2-2`, correct `type`, `lessons_applied`). Write the `.md` first,
then Edit the index.

## Step 3: Update task status and index fields

Read `{spec_path}/tasks/index.yaml`: set the `lpl-2-2` entry's `status` per `overall_status`
(honouring any `task_status_intent`), `failure_count`/`last_failure_reason` per the standard
rules; top-level `current_phase` stays 2; `next_task` on a pass is `lpl-2-review` (both its
dependencies, lpl-2-1 and lpl-2-2, are then `passed`). Note phase completion of the
implementation tasks in your output — the review task is the phase boundary.

## Step 3a: Assumption Validation Log audit

`spec.md` HAS an AVL (A1–A9). Walk it as a checklist. Rows with evidence from THIS task:

- **A9** (value-asserting e2e specs survive the shape change without edits) — mechanical rule:
  IF all four specs passed WITHOUT spec edits, do NOT change `Current Status` (Phase 3's re-run
  completes the row's method); record in the handoff's notes: "Phase 2 half satisfied — all four
  specs green unedited (name them, with wall-clocks); status remains Pending until Phase 3."
  IF a spec needed a shape-assertion edit (a recorded deviation), Edit the row:
  `Current Status` → `Refined`, `Validated When` → `Phase 2 (lpl-2-2)`, `Validation Method` →
  "sequential re-run of the four value-asserting specs", `Outcome` → one sentence naming the
  edited spec(s) and the assertion change.
- **A2** (no live-site consumers) — mechanical rule: IF the evaluator's live-page byte-clean
  check passed (zero `data-section-id` on the live page), append that fact to the row's existing
  `Outcome` text (set by lpl-2-1's documentation step); do not change the status. Otherwise
  state "no further change this task" in the handoff notes.

All other rows: state the explicit "no row closes this task" disposition rather than skipping
silently. After any edit, `git diff -- {spec_path}/spec.md` must show the hunks.

## Step 4: Record deviations (conditional)

Only if the generator reported deviations: canonical entry shape in the `lpl-2-2` `deviations`
array, meta-counter update for `budget_counted: true` entries, and the mechanical
`rg '^\s*deviations: \[\]' {spec_path}/tasks/index.yaml` verification.

## Step 5: Craft the commit message

Format `[lpl-2-2]: refactor - <summary>` — `refactor` because the templates are restructured onto
the already-shipped contract (lpl-2-1 was the behaviour change; this diff relocates the anchor
emission into the templates and deletes the hardcoded one). First line under 72 characters;
flowing prose covering the 8-file migration, the double-emission fix, and the e2e re-run
outcomes. End with the literal placeholder:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Step 6: Process reflection

Write `{spec_path}/tasks/lpl-2-2/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

## Output format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
`audit_summary` is `null`.
