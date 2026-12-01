# Documentation: audit-2-1

You are the documentation step for `audit-2-1` in the `audit-route` spec. The generator authored `.context/praxis/templates/base/audit-pipeline.yaml` and appended a Pipeline Types entry to `.context/praxis/templates/composition-diagram.md`. The evaluator has issued a verdict. Record what happened, update task and progress state, prepare a commit message.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. All numbered steps and boundaries from the base template apply verbatim. Sections below are task-specific.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- **Spec path**: `.context/praxis/specs/audit-route`
- **Task ID**: `audit-2-1`
- **Task title**: Author base audit-pipeline YAML and first composition-diagram update
- **Phase**: 2
- **Complexity**: 1hr
- **Prescribed lessons**: `cross-source-schema-parity`
- **Diagrams array**: `[]`

## Step 3 — Task Status and `next_task` Specifics

After updating audit-2-1's status:

- On `passed`: set `next_task` to `audit-2-2` (its dependencies array is `[audit-2-1]`, so audit-2-1 passing unblocks it as the next pending task in phase 2).
- On `failed` with `failure_count < 3`: leave `next_task` at `audit-2-1`.
- On `failed` with `failure_count >= 3`: audit-2-2 stays blocked (depends on audit-2-1); compute `next_task` per the priority order — likely audit-2-2 can't run, so the pipeline stalls and `next_task` may be `null` pending human direction.

**Do not advance `current_phase` past 2.** audit-2-review owns the phase boundary, not audit-2-1.

## Step 3a — Assumption Validation Log

No-op. No A-rows are scoped to Phase 2 template authoring (the assumption-validation log's rows A1–A10 target the audit pipeline's runtime behaviour, validated in Phases 3, 4, 5 reality-tests). Record under the documentation-result handoff's "Assumption Log audit" notes block: "All 10 rows considered; none scoped to Phase 2 template authoring; none updated."

## Step 3b — Deviation Meta-Counter

If the generator reported any `budget_counted: true` deviations, increment `meta.deviation_tracking.current_count` by that count and append `audit-2-1` to `tasks_with_deviations`. Otherwise leave unchanged.

A likely deviation surface for this task: the generator may have chosen a marker for the orchestrator-only baseline step (`type: orchestrator`, an inline comment, or absence-of-model) that diverges from the prompt's suggestion. If the generator flagged that choice as `budget_counted: true`, increment.

## Step 4 — Diagram Evaluation

Skipped. `diagrams: []`.

## Step 5 — Commit Message

Format: `[audit-2-1]: feat - Author audit-pipeline base YAML and composition-diagram entry`. Commit type `feat`.

Body should briefly name the two deliverables (the new pipeline YAML with its nine ordered steps; the appended Pipeline Types entry) and reference the cross-source-schema-parity discipline that anchored the step ID list against the spec's phase names. Keep prose short — handoff carries the detail.

## Step 6 — Process Reflection

Write `handoffs/process-reflection-documentation.md` per the base template.

## Output Format

Use `.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` block: null/omit (not an audit-style task).
