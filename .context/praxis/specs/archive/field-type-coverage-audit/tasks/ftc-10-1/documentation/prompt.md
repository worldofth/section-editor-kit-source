# Documentation Prompt — ftc-10-1: Coverage Table Closure

You are the documentation step for ftc-10-1. The generator updated `.context/praxis/diagrams/architecture/field-type-coverage.md` (and optionally `.context/praxis/diagrams/architecture/field-type-addition-surface.md`) to close the field-type-coverage-audit. Your job is to record the closure in the progress index, update the task and top-level index fields, evaluate diagram impact, craft a commit message, and write a process reflection.

This task is standard-documentation-flow. Follow `.context/praxis/templates/documentation/standard.md` as your structural reference; this prompt names the task-specific overrides.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. Read-only git commands (`git status`, `git diff`, `git log`, `git show`) are allowed. The orchestrator handles the commit step after you return your handoff. See `.context/praxis/templates/documentation/standard.md`'s "DO NOT COMMIT" section for the full rationale.

## Context

The orchestrator passes:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-10-1`
- `task_title`: "Two-pass audit + update coverage table to final state"
- `generator_summary`: from `handoffs/generator-result-{N}.md`
- `evaluator_results`: from `handoffs/evaluator-result-{N}.md`
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number
- `prescribed_lessons`: `[two-pass-acceptance-audit, audit-procedure-as-template-deliverable]`
- `diagrams`: `[architecture/field-type-coverage.md, architecture/field-type-addition-surface.md]`

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write `progress/session-{NNN}.md` (zero-padded to 3 digits) using `.context/praxis/templates/session.md` as the structural template.

The session prose for this task is naturally framed as "the audit closure". Include:

- **Summary**: One or two sentences naming the closure outcome — how many cells flipped from ❌ to ✅, how many remain ❌ with intentional-system annotations, whether the addition-surface diagram was touched, and whether the spec is now ready for the Phase 10 review + full-spec review + spec closure.
- **Two-Pass Discipline**: A short paragraph describing how the generator's Pass 1 (predecessor claims) and Pass 2 (independent file re-read) discipline ran, with any disagreements that surfaced explicitly named. If no disagreements surfaced, state that fact.
- **Cells Closed**: A summary count by predecessor — e.g., "ftc-5-1 closed 11 YAML-location cells; ftc-6-1 closed 1 YAML-location cell (global-section); ftc-7.5-1 closed 3 tier-flip cells; ftc-8-1 closed 27 kitchen-sink cells; ftc-8-2 closed 10 kitchen-sink cells". This may be drawn from the generator handoff's Pass-2 enumeration.
- **Intentional Absences**: List the four intentional ❌ cells (auto-uuid, migration-path, section-picker, tab) and confirm each now carries an inline annotation per the closure discipline.
- **Lessons Applied**: Two prescribed lessons — `two-pass-acceptance-audit` and `audit-procedure-as-template-deliverable`. Quote the generator's description of how each was applied; do not paraphrase.

Write the session in flowing prose with complete sentences. Use markdown for inline code and simple headings; bullet lists are acceptable where genuinely clearer (the per-predecessor cell-count list is a natural list).

## Step 2 — Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`, then Edit it per `documentation/standard.md` Step 2. Increment `total_sessions`, update `last_session`, append a new entry with:

- `task_id: ftc-10-1`
- `task_title: "Two-pass audit + update coverage table to final state"`
- `status: passed` (assuming `overall_status` is `passed`)
- `type: standard`
- `file: session-{NNN}.md`
- `lessons_applied: [two-pass-acceptance-audit, audit-procedure-as-template-deliverable]` (assuming the generator self-reported both)

Write the `.md` file before editing the index — the index must never reference a file that does not exist.

## Step 3 — Update Task and Top-Level Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

- **`ftc-10-1.status`**: `passed`
- **`ftc-10-1.failure_count`**: leave unchanged (no retries expected for a clean two-pass audit closure)
- **`ftc-10-1.last_failure_reason`**: clear to empty
- **Top-level `current_phase`**: set to `10` if not already (Phase 10 is now active).
- **Top-level `next_task`**: compute per the priority rule. Expected: `ftc-10-review` (the next pending task whose dependencies are satisfied — `ftc-10-1` now `passed`).

## Step 3a — Assumption Validation Log Audit

The spec has an Assumption Validation Log. Walk it as a checklist:

| ID | Current Status (pre-Phase-10) | Phase 10 impact |
|---|---|---|
| A1 | Confirmed (Phase 7) | None — already closed |
| A2 | Confirmed (Phase 7) | None — already closed |
| A3 | Confirmed (Phase 4) | None — already closed |
| A4 | Confirmed (Phase 5) | None — already closed |
| A5 | Confirmed (Phase 1) | None — already closed |
| A6 | Confirmed (Phase 3) | None — already closed |
| A7 | Confirmed (Phase 5) | None — already closed |

All seven assumption rows are already at `Confirmed` from earlier phases. Phase 10 does not generate new assumption-validation evidence — it is the audit closure phase, not an assumption-validation phase. Record an "Assumption Log audit" notes block in your documentation handoff confirming you walked the log and that no rows required updates.

Run `git diff .context/praxis/specs/field-type-coverage-audit/spec.md` after the audit. The diff MUST show NO changes to spec.md (because no rows needed updates). If the diff shows changes you did not intend, something has gone wrong — investigate before declaring Step 3a complete.

## Step 3b — Deviation Meta-Counter Update

ftc-10-1's deviations array is expected to be `[]` after a clean two-pass closure. If the generator handoff reports zero deviations, skip the meta-counter update — no `budget_counted: true` entries means no increment.

If the generator handoff reports any deviations with `budget_counted: true`, increment `meta.deviation_tracking.current_count` accordingly and append `ftc-10-1` to `meta.deviation_tracking.tasks_with_deviations`. The expected_per_10_tasks is informational, not blocking.

## Step 3c — Not-Git-Tracked Deliverable Addendum

Skip this step. The deliverable (the coverage table) is git-tracked (it lives under `.context/praxis/diagrams/architecture/` which is in-repo).

## Step 4 — Evaluate Diagrams

The `diagrams` array contains two entries: `architecture/field-type-coverage.md` and `architecture/field-type-addition-surface.md`.

For `field-type-coverage.md`: this is the deliverable the generator just produced. The diagram is current (the generator's edits ARE the diagram update). No further action required — record "no impact (the diagram IS the deliverable)" in your handoff.

For `field-type-addition-surface.md`: check whether the generator touched it (per Step 6 of the generator prompt). If the generator handoff records a touch, the diagram is current — record "no impact (touched by generator)". If the generator handoff records no touch, confirm the diagram remains accurate against the post-Phase-10 coverage table; if you spot a stale reference (e.g., the singular `compound-fields` group mentioned without acknowledging the post-Phase-7.5 split), flag the diagram as `outdated` via `/mermaid-diagram update-status` per the standard documentation flow. Otherwise record "no impact" and move on.

## Step 5 — Craft the Commit Message

Use the format `[ftc-10-1]: docs - Close coverage table audit; record session-NNN`.

The deliverable is markdown / YAML only (no code changes), so the commit type is `docs`. If the addition-surface diagram was touched as part of the closure, the commit is still `docs` (both files are markdown).

```
[ftc-10-1]: docs - Close coverage table audit; record session-NNN

Update the field-type coverage table at .context/praxis/diagrams/architecture/
field-type-coverage.md to its final closure state. Confirm every previously-❌
cell is now ✅ via independent re-read of source-of-truth files (Pass 2 of the
two-pass audit). Annotate the four intentional system-field absences (auto-uuid,
migration-path, section-picker, tab) with inline rationale. Append a changelog
entry naming this closure.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder. The orchestrator substitutes its own model identity at commit time. Keep the first line under 72 characters.

## Step 6 — Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per the standard process-reflection format. Focus on friction patterns: any handoff-loading friction, index-edit friction, repeated reads of the spec to confirm assumption-row dispositions. Do not describe what you documented; that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation-result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include `audit_summary: null` — this is not an audit-style task whose deliverable is a categorised findings document (the coverage table is a reference artefact, not an audit findings list, so the `audit_summary` block does not apply).
