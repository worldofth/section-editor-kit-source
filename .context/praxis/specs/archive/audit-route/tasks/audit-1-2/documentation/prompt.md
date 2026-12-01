# Documentation: audit-1-2

You are the documentation step for `audit-1-2` in the `audit-route` spec. The generator authored five deterministic-pre-filter category detail files, and the evaluator has issued a verdict. Record what happened, update task and progress state, prepare a commit message.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. All numbered steps and boundaries from the base template apply verbatim. Sections below are task-specific.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- **Spec path**: `.context/praxis/specs/audit-route`
- **Task ID**: `audit-1-2`
- **Task title**: Author deterministic-pre-filter categories (subprocess-injection, barrel-files, dead-code, premature-abstraction, inconsistent-patterns)
- **Phase**: 1
- **Complexity**: 1hr 30min
- **Prescribed lessons**: `cross-source-schema-parity`, `cross-category-schema-parity-via-predecessor-read`
- **Diagrams array**: `[]`

## Step 3 — Task Status and `next_task` Specifics

After updating audit-1-2's status:

- On `passed`: set `next_task` to `audit-1-3` (its dependencies array is `[audit-1-2]`, so audit-1-2 passing unblocks it as the next pending task in phase 1).
- On `failed` with `failure_count < 3`: leave `next_task` at `audit-1-2`.
- On `failed` with `failure_count >= 3`: audit-1-3 stays blocked (depends on audit-1-2); compute `next_task` per the priority order — likely audit-1-3 can't run, so the pipeline stalls and `next_task` may be `null` pending human direction.

**Do not advance `current_phase` past 1.** audit-1-review owns the phase boundary, not audit-1-2.

## Step 3a — Assumption Validation Log

No-op. Same rationale as audit-1-1: no A-rows are scoped to Phase 1 catalogue authoring. Record under the documentation-result handoff's "Assumption Log audit" notes block: "All 10 rows considered; none scoped to Phase 1 catalogue authoring; none updated."

## Step 3b — Deviation Meta-Counter

If the generator reported any `budget_counted: true` deviations, increment `meta.deviation_tracking.current_count` by that count and append `audit-1-2` to `tasks_with_deviations`. Otherwise leave unchanged.

A likely deviation surface for this task: the generator may flag a spec-vs-predecessor structural divergence found during the runtime-read step (e.g., audit-1-1 added a sub-section the spec didn't prescribe, or used a slightly different pin-sentence wording). If the generator absorbed the divergence into audit-1-2's files (because predecessor wins over spec) and surfaced it, that's a `pre_approved: false`, `budget_counted: true` deviation entry — increment.

## Step 4 — Diagram Evaluation

Skipped. `diagrams: []`.

## Step 5 — Commit Message

Format: `[audit-1-2]: feat - Author deterministic-pre-filter audit categories`. Commit type `feat`.

Body should briefly name the five categories and reference the predecessor-output runtime-read pattern that anchored the schema parity. Keep prose short — handoff carries the detail.

## Step 6 — Process Reflection

Write `handoffs/process-reflection-documentation.md` per the base template.

## Output Format

Use `.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` block: null/omit (not an audit-style task).
