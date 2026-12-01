# Documentation Prompt: e2e-4-1

You are the documentation step for `e2e-4-1` — the task that authored the new `run-e2e` praxis route and registered it in the routes index. The generator and evaluator have completed; your job is to record what happened.

This adapts `.context/praxis/templates/documentation/standard.md`. Follow that template's six-step flow (write progress session → update task status → evaluate diagrams → craft commit message → write process reflection → report results); this prompt only injects task-specific identity and the per-step adjustments noted below.

## Task identity

- **spec_path**: `.context/praxis/specs/automated-e2e-tests/`
- **task_id**: `e2e-4-1`
- **task_title**: "Author .frameworks/praxis/routes/run-e2e/SKILL.md + register in routes.md"
- **task_complexity**: `3hr`
- **prescribed_lessons**: `cross-source-schema-parity`, `acceptance-criteria`
- **diagrams**: `[architecture/validation-flow.md]` (per the task's index entry)
- **next_task on passed outcome**: `e2e-4-review`
- **current_phase advancement**: do NOT advance `current_phase` past 4. Phase 4 is not closed until `e2e-4-review` runs and passes.

## Step 1 — Progress session

Write the session `.md` file to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md` (next session number — read `progress/index.yaml` to find the current `last_session` and increment).

Ground the session in `git status` and `git diff --stat` output. The expected diff is small (one new SKILL.md, one routes.md edit, plus task-folder bookkeeping under `tasks/e2e-4-1/`). If the diff includes anything outside that scope, surface it in the session — this task is markdown-only and any source-code change is a deviation worth recording.

Include a `### Lessons Applied` section reporting how the generator applied `cross-source-schema-parity` and `acceptance-criteria` (read the generator handoff's "Lessons applied" block and the Acceptance Reasoning section).

## Step 2 — Update task status and index fields

Set `tasks/index.yaml` `e2e-4-1` entry to:

- `status: passed` (on a clean evaluator pass)
- `failure_count: 0` (or carry forward if iteration count > 1)
- `next_task: e2e-4-review` at the top of the index
- `current_phase: 4` (do NOT advance to 5 — Phase 4 is not closed until `e2e-4-review` runs and passes)

If the evaluator returned `fail` on iteration 3:

- `status: failed`
- `failure_count: 3`
- `last_failure_reason:` quote the evaluator's verdict rationale
- `next_task` stays at `e2e-4-1` for retry consideration (or to flag the human depending on the spec's retry policy)

### Step 3a — Assumption Validation Log Audit

Read `.context/praxis/specs/automated-e2e-tests/spec.md`'s Assumption Validation Log table. Phase 4 does not directly validate any assumption row scoped to it (A1, A3, A4, A5 belong to Phases 1–3; A2, A6, A7, A8, A9, A10 belong to Phases 5–9). Step 3a is therefore a no-op for THIS task unless the generator's handoff explicitly cites evidence for an A-row not yet Confirmed.

If the generator's handoff incidentally cites evidence relevant to A4 ("the cleanup contract section names the inert-without-env-var invariant verbatim, confirming the discipline persists into the route documentation"), that is reinforcement, not new validation evidence — do NOT update A4's status on this task. Updates for Phase-4-incidental evidence belong at `e2e-4-review`'s documentation step, where the cross-task review aggregate provides the right context.

If you find yourself contemplating an A-row update on this task, read its current status row first; if it is already Confirmed, the contemplation is redundant; if it is Pending and Phase 4 is genuinely the validating phase, surface that in the session and let `e2e-4-review`'s documentation step decide.

### Step 3b — Deviation Meta-Counter Update

Read the task's `deviations` array from `tasks/index.yaml` (initially `[]`). If the generator-result handoff reports any new deviations and they are recorded in the array with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries (NOT by 1 — see the index file's convention note) and append `e2e-4-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

This task's plan describes a tightly-scoped markdown deliverable; deviations are unlikely. Do NOT increment the counter speculatively — only when the generator's handoff explicitly reports a deviation.

## Step 4 — Diagram evaluation

The task's `diagrams` array references `architecture/validation-flow.md`. The deliverable is a markdown route definition; it does not change the validation flow's runtime behaviour, but Phase 4's route is the entry point for invoking validation against a built site, so the diagram MAY benefit from a node or annotation referencing the new route.

Read `.context/praxis/diagrams/architecture/validation-flow.md`. Decide:

- **Update**: if the diagram already names other praxis routes (work-next, manage-tasks) as nodes and would benefit from a sibling `run-e2e` node, propose the update inline in the documentation handoff's "Diagram evaluation" section with the specific edit (don't make the edit yourself unless the documentation template explicitly delegates that to you).
- **No-op**: if the diagram is a code-flow diagram (PHP → React → PHP cycle) and the route is upstream of that flow, no update is warranted.
- **Stale flag**: if the diagram is out of date for reasons unrelated to this task, flag the staleness for a future maintenance pass — do not update on this task.

Document the decision and rationale in the documentation handoff.

## Step 5 — Commit message

Compose a commit message following the project's recent commit style. Read `git log --oneline -10` to confirm the style is still `[task-id]: type - description`. The expected message:

```
[e2e-4-1]: feat - Author run-e2e praxis route and register in routes index

Document the dispatch contract (suite + env arguments), the seven-section
triage summariser report shape, the scope-change-vs-regression heuristic,
and the cleanup contract. Register the route under '## Execution' in
.frameworks/praxis/routes.md.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

Adjust the model name in the Co-Authored-By line to match the actual documentation agent (haiku 4.5 by default; if the orchestrator dispatched a different model, use that).

The orchestrator handles `git add` and `git commit` after this documentation step returns — you do NOT run git commands.

## Step 6 — Process reflection

Write a brief process reflection to `<task-folder>/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed Reads, mis-formatted YAML edits, session-number contention) — not on what you wrote.

## Step 7 — Documentation result handoff

Write the handoff to `<task-folder>/handoffs/documentation-result-N.md` following `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session number and file path
- Status set on `e2e-4-1` and the index field updates (next_task, current_phase, deviation counter changes)
- Diagram evaluation outcome (updated / no-op / stale-flagged)
- Commit message composed
- A1–A10 audit outcome (no changes expected on this task — confirm the no-op decision)

## Boundaries

- You do not modify source code or the deliverable files.
- You do not run `git add`, `git commit`, or `git push` — the orchestrator handles git operations.
- You do not spawn sub-agents.
- You do not advance `current_phase` past 4 — Phase 4 only closes when `e2e-4-review` passes.
