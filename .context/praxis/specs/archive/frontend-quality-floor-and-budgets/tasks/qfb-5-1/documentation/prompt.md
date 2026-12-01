# Documentation — qfb-5-1: adversarial pre-read subagent + gate wiring

You are the documentation step for qfb-5-1. Adapt `.context/praxis/templates/documentation/deviation.md` — **read it in full at runtime and follow its steps verbatim**. The `deviation.md` variant is used (not `standard.md`) because this task carried genuine authoring latitude — the reviewer-prompt home, the boundary reconciliation, and what the pre-read consumes were design decisions the generator may have resolved differently than the plan assumed. If the generator's handoff reports no deviation, the deviation-recording steps degrade gracefully (record "no deviation" and proceed); do not invent one.

This prompt names the task-specific bindings; it does not restate `deviation.md`'s procedures.

## Task facts

- `spec_path`: `.context/praxis/specs/frontend-quality-floor-and-budgets`
- `task_id`: `qfb-5-1`
- `task_title`: Author the fresh-context adversarial pre-read subagent + gate wiring
- `phase`: 5 (Adversarial pre-read at the gate)
- Deliverables: `.frameworks/frontend/routes/design/adversarial-pre-read.md` (new reviewer prompt), a surgical edit to `.frameworks/frontend/routes/design/SKILL.md` (Phase 3 dispatch wiring + boundary reconciliation), and `generator/validation-evidence.md`. All are git-tracked in-repo — the Not-Git-Tracked addendum does NOT apply.
- Prescribed `lessons`: `conversational-skill-validation-discipline`, `conversational-vs-autonomous`. Cite each in the `### Lessons Applied` section with a one-line evidence pointer; also name any universal lessons the work visibly applied (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `spec-assumption-verification`) per the audit-trail discipline.
- `diagrams`: `[architecture/frontend-quality-floor-flow.md]` (resolve under the shared root `.context/praxis/diagrams/`). Evaluate whether the Phase 5 pre-read wiring changes the flow — this is the diagram's designated Phase 5 node, so a minor additive update (the pre-read as a sharpening input at the Phase 3 gate) is likely; flag for review if uncertain.
- Commit type: `feat` — the route gains a new capability (the adversarial pre-read at the gate). Use `[qfb-5-1]: feat - ...`.

## Assumption Validation Log audit (Step 3a — mandatory walk)

`spec.md` carries an Assumption Validation Log (rows A1–A6). Read it (`rg -n 'Assumption Validation Log' spec.md` — it is a `###` heading). This task is the Phase 5 realisation of the "adversarial pre-read sharpens, never replaces" contract, and it produces partial evidence for **A6** (whether `delight` can be budgeted meaningfully beyond motion + compositional boldness — the pre-read's budget-adherence judgement exercises the compositional-boldness / moment-concentration dimensions). Walk every row per the checklist; for A6 apply the **partial-evidence third disposition** (record grounded partial evidence in `Validated When` / `Validation Method` / `Outcome`, leave `Current Status` at `Pending` — one main-thread simulation on fixtures is not a full close). State the explicit per-row disposition for the rows that do not close this phase. After any narrated row update, run `git diff -- spec.md` to confirm the Edit actually landed (a narrated-but-unmade edit is the recurring miss).

## Reminders

Write the session `.md` first, then register it in `progress/index.yaml` (two-step order). Update `tasks/index.yaml` task-level fields (status, failure_count, last_failure_reason) and top-level fields (current_phase, next_task — the next pending task after qfb-5-1 passes is `qfb-5-review`, whose dependency `qfb-5-1` will then be `passed`). If the generator reported `budget_counted: true` deviations, update `meta.deviation_tracking` and run the mechanical `deviations: []` verification check. You do NOT run `git add/commit` — the orchestrator commits after you return; craft the commit message into your handoff's `commit_message` field with the `{orchestrator will substitute}` co-author placeholder.

Write your process reflection to `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
