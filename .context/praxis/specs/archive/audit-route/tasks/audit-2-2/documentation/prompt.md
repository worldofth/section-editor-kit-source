# Documentation: audit-2-2

You are the documentation step for `audit-2-2` in the `audit-route` spec. The generator authored five new generator-template files under `.context/praxis/templates/generator/` (audit-recon, audit-finder, audit-verifier, audit-synthesis-vertical, audit-synthesis-horizontal). The evaluator has issued a verdict. Record what happened, update task and progress state, prepare a commit message.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. All numbered steps and boundaries from the base template apply verbatim. Sections below are task-specific.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- **Spec path**: `.context/praxis/specs/audit-route`
- **Task ID**: `audit-2-2`
- **Task title**: Author five agent-prompt generator templates (recon, finder, verifier, synthesis-vertical, synthesis-horizontal)
- **Phase**: 2
- **Complexity**: 1hr 30min
- **Prescribed lessons**: `cross-source-schema-parity`
- **Diagrams array**: `[]`

## Step 3 — Task Status and `next_task` Specifics

After updating audit-2-2's status:

- On `passed`: set `next_task` to `audit-2-3` (its dependencies array is `[audit-2-2]`, so audit-2-2 passing unblocks it as the next pending task in phase 2).
- On `failed` with `failure_count < 3`: leave `next_task` at `audit-2-2`.
- On `failed` with `failure_count >= 3`: audit-2-3 stays blocked; compute `next_task` per the priority order — likely the pipeline stalls and `next_task` may be `null` pending human direction.

**Do not advance `current_phase` past 2.** audit-2-review owns the phase boundary, not audit-2-2.

## Step 3a — Assumption Validation Log

No-op. Same rationale as audit-2-1: no A-rows are scoped to Phase 2 template authoring. Record under the documentation-result handoff's "Assumption Log audit" notes block: "All 10 rows considered; none scoped to Phase 2 template authoring; none updated."

## Step 3b — Deviation Meta-Counter

If the generator reported any `budget_counted: true` deviations, increment `meta.deviation_tracking.current_count` by that count and append `audit-2-2` to `tasks_with_deviations`. Otherwise leave unchanged.

A likely deviation surface for this task: the generator may have flagged the live audit-pipeline.yaml's handoff path patterns as differing from the predecessor-briefing's quoted text (per the live-files-win override). If the generator absorbed the divergence into the five templates and surfaced it, that's a `pre_approved: false`, `budget_counted: true` entry — increment.

Another possible surface: the generator may have noted that the task's `index.yaml` title says "four agent-prompt generator templates" while the project-plan enumerates and authorises five. This is a documentation drift, not a code deviation; record it as an observation in the documentation handoff but do NOT increment the deviation counter (it's a pre-existing wording slip in the tasks/index.yaml file, not something the generator introduced).

## Step 4 — Diagram Evaluation

Skipped. `diagrams: []`.

## Step 5 — Commit Message

Format: `[audit-2-2]: feat - Author five audit-agent generator templates`. Commit type `feat`.

Body should briefly name the five templates by step (recon, finder, verifier, vertical synthesis, horizontal synthesis), name the inheritance from `generator/audit.md`, and reference the cross-source-schema-parity discipline that anchored the eight-H2 set and the step ID + handoff path references against audit-2-1's audit-pipeline.yaml. Keep prose short — handoff carries the detail.

## Step 6 — Process Reflection

Write `handoffs/process-reflection-documentation.md` per the base template.

## Output Format

Use `.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` block: null/omit (not an audit-style task).

In the documentation handoff's notes block, flag for audit-2-review: "Task-title wording slip in `.context/praxis/specs/audit-route/tasks/index.yaml`: audit-2-2's title says 'four agent-prompt generator templates' but enumerates and authorises five. Project-plan also names five. Five is canonical; the title's 'four' is a documentation drift that audit-2-review should consider for inclusion in the phase review's findings or for inline correction during the phase-review fix loop."
