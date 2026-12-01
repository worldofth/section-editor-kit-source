# Documentation: audit-2-3

You are the documentation step for `audit-2-3` in the `audit-route` spec. The generator authored four new template files (audit-overview, audit-finding, audit-step2-decision, audit-synthesis-review-decision) and performed the second composition-diagram.md edit of Phase 2. The evaluator has issued a verdict. Record what happened, update task and progress state, prepare a commit message.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. All numbered steps and boundaries from the base template apply verbatim. Sections below are task-specific.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- **Spec path**: `.context/praxis/specs/audit-route`
- **Task ID**: `audit-2-3`
- **Task title**: Author overview generator, handoff template, two human-decision review templates, and second composition-diagram update
- **Phase**: 2
- **Complexity**: 1hr 30min
- **Prescribed lessons**: `handoff-runtime-read`, `cross-source-schema-parity`
- **Diagrams array**: `[]`

## Step 3 — Task Status and `next_task` Specifics

After updating audit-2-3's status:

- On `passed`: set `next_task` to `audit-2-review` (its dependencies array is `[audit-2-1, audit-2-2, audit-2-3]`, all of which will be passed once this task lands).
- On `failed` with `failure_count < 3`: leave `next_task` at `audit-2-3`.
- On `failed` with `failure_count >= 3`: audit-2-review stays blocked; compute `next_task` per the priority order — likely the pipeline stalls and `next_task` may be `null` pending human direction.

**Do not advance `current_phase` past 2.** audit-2-review owns the phase boundary, not audit-2-3.

## Step 3a — Assumption Validation Log

No-op. No A-rows scoped to Phase 2 template authoring. Record under the documentation-result handoff's "Assumption Log audit" notes block: "All 10 rows considered; none scoped to Phase 2 template authoring; none updated."

## Step 3b — Deviation Meta-Counter

If the generator reported any `budget_counted: true` deviations, increment `meta.deviation_tracking.current_count` by that count and append `audit-2-3` to `tasks_with_deviations`. Otherwise leave unchanged.

Likely deviation surfaces:

- **Composition-diagram Template Reference list**: if the list doesn't exist in the live composition-diagram.md, Surface D is a no-op and the generator should have flagged it. This is a documentation-side observation (the list's existence is the canonical-source's choice), not a code deviation; record but do NOT increment unless the generator explicitly flagged `budget_counted: true`.
- **Composition-diagram Handoff Templates section**: if the section had to be created (didn't pre-exist), the generator did extra work. This is in-scope (the generator prompt explicitly directs creation if absent), not a deviation per se; record as a structural observation.
- **Live audit-pipeline.yaml's handoff path patterns**: if the generator found the live patterns differed from the predecessor-briefing's quoted text (e.g., audit-2-1 chose `audit/{date}-{n}/areas/{area}/finder/{category}.md` instead of nesting under `handoffs/`), the generator should have absorbed the divergence per live-files-win. Record as a `pre_approved: false`, `budget_counted: true` entry if surfaced.

## Step 4 — Diagram Evaluation

Skipped. `diagrams: []`.

## Step 5 — Commit Message

Format: `[audit-2-3]: feat - Author overview/handoff/decision templates and complete composition-diagram for audit-route`. Commit type `feat`.

Body should briefly name the four new template files, note that audit-2-2's dangling reference to `templates/handoff/audit-finding.md` now resolves, name the five composition-diagram edit surfaces (six generator subsections, one handoff subsection, two review subsections, Template Reference list updates, and the section-creation work if applicable), and reference both prescribed lessons (handoff-runtime-read for the composition-diagram re-reads; cross-source-schema-parity for the three-section spine byte-identity + step ID + handoff path verification). Keep prose short — handoff carries the detail.

## Step 6 — Process Reflection

Write `handoffs/process-reflection-documentation.md` per the base template.

## Output Format

Use `.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` block: null/omit (not an audit-style task).

In the documentation handoff's notes block, confirm:

- "audit-2-3 completes Phase 2's Pipeline Templates work. Audit-2-1 landed the pipeline YAML; audit-2-2 landed five agent generator templates; this task lands the overview generator, the structured-finding handoff template, two human-decision-gate templates, and the second composition-diagram edit registering all nine new template files in the catalogue."
- "audit-2-2's dangling forward reference to `.context/praxis/templates/handoff/audit-finding.md` is resolved by this task."
- "Next: audit-2-review (phase 2 review) is the gate before Phase 3 (route skeleton + recon + baseline) begins."
