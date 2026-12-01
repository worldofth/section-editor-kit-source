# Documentation: audit-1-1

You are the documentation step for `audit-1-1` in the `audit-route` spec. The generator authored the catalogue index plus two project-aware category detail files, and the evaluator has issued a verdict. Your job is to record what happened, update task and progress state, and prepare a commit message.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. All numbered steps (1 Write Session, 2 Update Progress Index, 3 Update Task Status, 3a Assumption Validation Log, 3b Deviation Meta-Counter, 4 Evaluate Diagrams, 5 Commit Message, 6 Process Reflection) and the boundaries (no source-code modification, no test runs, no git ops) from the base template apply verbatim. Sections below are task-specific layering on top of that flow.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- **Spec path**: `.context/praxis/specs/audit-route`
- **Task ID**: `audit-1-1`
- **Task title**: Author catalogue index + project-aware categories (lessons-compliance, diagram-drift)
- **Phase**: 1
- **Complexity**: 1hr 30min
- **Prescribed lessons**: `cross-source-schema-parity`
- **Diagrams array**: `[]` (no diagrams associated with this task)

## Step 3 — Task Status and `next_task` Specifics

After updating the current task's status:

- On `passed`: set `next_task` to `audit-1-2`. Audit-1-2's dependencies array is `[audit-1-1]`, so once audit-1-1 passes its dependencies are satisfied and it becomes the next pending task in phase 1.
- On `failed` with `failure_count < 3`: leave `next_task` at `audit-1-1` (this task is a retry candidate, priority (a)).
- On `failed` with `failure_count >= 3`: set `next_task` to the next pending task in phase 1 whose dependencies are still satisfied — but since audit-1-2 depends on audit-1-1, that path will be blocked. Effectively `next_task` would be `null` and the human must decide.

**Do not advance `current_phase` past 1.** Audit-1-1 is the first task of phase 1; the phase has at least three more tasks to run (audit-1-2, audit-1-3, audit-1-review). The phase boundary is crossed only when audit-1-review passes, and that update is owned by audit-1-review's documentation step (which uses the review-documentation template).

## Step 3a — Assumption Validation Log

This task is a **no-op for the assumption log**. The audit-route spec's Assumption Validation Log has 10 rows (A1–A10), none of which are scoped to catalogue authoring:

- A1, A2, A10 are Phase 4 reality-test bound
- A3, A4, A6, A7, A8 are Phase 5 reality-test bound
- A5 is Phase 3 reality-test bound
- A9 is post-v1 real-usage bound

No row's evidence is satisfied or contradicted by this task. Record under the documentation-result handoff's "Assumption Log audit" notes block: "All 10 rows considered; none scoped to Phase 1 catalogue authoring; none updated. A-row updates begin at audit-3-3 (A5), audit-4-2 (A1, A2, A10), and audit-5-3 (A3, A4, A6, A7, A8)."

## Step 3b — Deviation Meta-Counter

`tasks/index.yaml` has `meta.deviation_tracking` with `expected_per_10_tasks: 3`, `current_count: 0`, `tasks_with_deviations: []`.

If the generator's handoff reported any `budget_counted: true` deviation entries in its `deviations` array, increment `current_count` by that count and append `audit-1-1` to `tasks_with_deviations`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) and orchestrator-level out-of-scope deviations (`budget_counted: false` with rationale) do NOT increment.

If no deviations were reported, leave the meta-counter unchanged.

## Step 4 — Diagram Evaluation

**Skipped**. The task's `diagrams` array in `tasks/index.yaml` is `[]`. The deliverable is markdown catalogue content under `.frameworks/praxis/routes/audit/categories/`; no architecture diagrams describe the catalogue's internals, and no diagrams in `.context/praxis/diagrams/` are affected by adding catalogue files. Skip Step 4 entirely.

## Step 5 — Commit Message

Use the format `[audit-1-1]: feat - <short summary>`. The commit type is `feat` (this task ships new framework content — three catalogue files where none existed before).

Suggested first line:

```
[audit-1-1]: feat - Author audit-categories catalogue index + project-aware categories
```

The body should briefly name the three files and the schema this task establishes for audit-1-2 and audit-1-3 to mirror. Keep prose short — the handoff carries the detail.

For a `failed` outcome, use `[audit-1-1]: feat - Audit-1-1 failed (see session-NNN)` and note the failure reason briefly.

## Step 6 — Process Reflection

Write `handoffs/process-reflection-documentation.md` per the base template. Focus on tool-call friction reading the prior handoffs, the progress index, and the task index — not on what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. This task is **not** an audit-style task in the sense of the optional `audit_summary` block (the deliverable is praxis-framework content, not an audit findings report) — leave the `audit_summary` block null or omit it.
