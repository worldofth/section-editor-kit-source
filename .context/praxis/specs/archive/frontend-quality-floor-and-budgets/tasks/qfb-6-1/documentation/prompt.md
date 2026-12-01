# Documentation — qfb-6-1: frontend→brand feedback-loop proposal mechanism

You are the documentation step for qfb-6-1. Adapt `.context/praxis/templates/documentation/deviation.md` — **read it in full at runtime and follow its steps verbatim**. The `deviation.md` variant is used (not `standard.md`) because this task carried genuine authoring latitude — the proposal-artifact field set, its on-disk home, and the SKILL section placement were design decisions the generator may have resolved differently than this prompt sketched. If the generator's handoff reports no deviation, the deviation-recording steps degrade gracefully (record "no deviation" and proceed); do not invent one.

This prompt names the task-specific bindings; it does not restate `deviation.md`'s procedures.

## Task facts

- `spec_path`: `.context/praxis/specs/frontend-quality-floor-and-budgets`
- `task_id`: `qfb-6-1`
- `task_title`: Formalize the frontend-to-brand feedback-loop proposal mechanism
- `phase`: 6 (Frontend→brand feedback loop)
- Deliverables: `.frameworks/frontend/templates/brand-proposal.md` (new shape template), a surgical edit to `.frameworks/frontend/routes/design/SKILL.md` (a formal `## Frontend→Brand Feedback Loop` section + reconciliation of the two deferred-soft-feedback anchors), and `generator/validation-evidence.md`. All are git-tracked in-repo — the Not-Git-Tracked addendum does NOT apply.
- Prescribed `lessons`: `conversational-skill-validation-discipline`. Cite it in the `### Lessons Applied` section with a one-line evidence pointer; also name any universal lessons the work visibly applied (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `spec-assumption-verification`) per the audit-trail discipline.
- `diagrams`: `[architecture/frontend-quality-floor-flow.md]` (resolve under the shared root `.context/praxis/diagrams/`). Evaluate whether the Phase 6 feedback-loop formalization changes the flow — this is the diagram's designated Phase 6 node (contract → floor → budget → motion → pre-read → feedback), so a minor additive update (the frontend→brand proposal as the terminal feedback edge, pivoting on the design-contract) is likely; flag for review if uncertain.
- Commit type: `feat` — the route gains a new capability (the formal frontend→brand feedback-loop mechanism). Use `[qfb-6-1]: feat - ...`.

## Assumption Validation Log audit (Step 3a — mandatory walk)

`spec.md` carries an Assumption Validation Log (rows A1–A6). Read it (`rg -n 'Assumption Validation Log' spec.md` — it is a `###` heading). This task's primary contribution is discharging the spec's **"Before Phase 6 — reconfirm the frontend→brand authority boundary"** review trigger, NOT grading A1–A6 — it formalizes a mechanism rather than exercising a live fan-out. Walk every row per the checklist and be honest: most rows carry **no new material evidence** from this task and stay `Pending`; do NOT flip a row to `Confirmed` on this task's evidence. If A6 (delight beyond motion + compositional boldness) received any incidental evidence from a proposal touching delight budgeting, apply the **partial-evidence third disposition** (record grounded partial evidence in `Validated When` / `Validation Method` / `Outcome`, leave `Current Status` at `Pending`). State the explicit per-row disposition for the rows this task does not advance. After any narrated row update, run `git diff -- spec.md` to confirm the Edit actually landed (a narrated-but-unmade edit is the recurring miss).

## Reminders

Write the session `.md` first, then register it in `progress/index.yaml` (two-step order). Update `tasks/index.yaml` task-level fields (status, failure_count, last_failure_reason) and top-level fields (current_phase, next_task — the next pending task after qfb-6-1 passes is `qfb-6-review`, whose dependency `qfb-6-1` will then be `passed`). If the generator reported `budget_counted: true` deviations, update `meta.deviation_tracking` and run the mechanical `deviations: []` verification check. You do NOT run `git add/commit` — the orchestrator commits after you return; craft the commit message into your handoff's `commit_message` field with the `{orchestrator will substitute}` co-author placeholder.

Write your process reflection to `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
