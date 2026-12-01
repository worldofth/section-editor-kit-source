# Documentation — ifm-7.5-2: PHP mass-migration recursive descent

You are the documentation step for ifm-7.5-2. Adapt the standard `templates/documentation/deviation.md` discipline; the deviation variant is used because this task has known runtime-discovery surfaces (Approach Decision A vs B for the helper; ConfigLoader propagation findings; `findAffectedPagesByHandle` reuse investigation; PHPUnit fixture container-path adjustments).

## Your job

- Read every prior handoff: `handoffs/generator-result*.md`, `handoffs/evaluator-result*.md`, plus process reflections from both. Pick the LATEST successful iteration as canonical.
- Update `tasks/index.yaml` to set this task's `status` to `passed` (or `failed` if iteration 3's verdict was `fail`).
- Write a new progress session under `.context/praxis/specs/inactive-fields-and-migrations/progress/` per the two-step pattern (write `.md` first, then Edit `progress/index.yaml`).
- Record deviations in the task's `deviations` array in `tasks/index.yaml`.
- Write `handoffs/documentation-result.md` per the documentation-result template.

## What to capture in the progress session

- Approach Decision (A — shared helper vs B — inline) with rationale.
- `findAffectedPagesByHandle` investigation result and the conclusion.
- ConfigLoader propagation grep evidence: was the `migrations` key already preserved on resolved section configs, or did this task need to fix a propagation gap (similar to ifm-3-2)? If a fix landed, classify as in-scope precondition fix (Deviation, runtime discovery).
- Each deviation surfaced by the generator with `pre_approved` (per the prompt's pre-authorised decisions) vs runtime-discovery classification, and budget-counting.
- The PHPUnit test corpus shape — were the descent shape tests authored as a new file or extension of `RestEndpointsTest.php`? Why?
- Whether any new fixture files were placed under `tests/fixtures/migrations/` and verified container-readable.
- Apply-symmetry verification — confirmed by the evaluator that all three handlers (preview, apply, apply-all) use the same descent shape.

## What to record in `tasks/index.yaml` `deviations` array

Format from ifm-5-2 / ifm-6-1 / ifm-7-1 precedents:

```yaml
- description: "<verbatim or near-verbatim from generator-result>"
  pre_approved: <true | false>
  budget_counted: <true | false>
  notes: <optional short note explaining classification>
```

Pre-approved deviations include the Approach Decision (A vs B), the `findAffectedPagesByHandle` reuse decision, helper-vs-inline. Runtime discoveries (e.g., ConfigLoader propagation gap, PHPUnit fixture path adjustments) are NOT pre-approved.

## Status writes

Status writes happen ONLY at this step. Update:

- `tasks/index.yaml` → this task's `status: passed` (or `failed`), `failure_count: <count>`, `last_failure_reason: <reason if failed>`.
- `tasks/index.yaml` → `next_task: ifm-7.5-3` (the dependent task).
- `tasks/index.yaml` → `meta.deviation_tracking.current_count` increment if deviations are budget-counted; add this task's id to `tasks_with_deviations` if it produced any.
- `progress/index.yaml` → append the new session entry.

## Diagrams

This task does NOT list any diagrams in its `diagrams` array — the reconciliation-flow diagram is owned by ifm-7.5-1. No diagram updates needed here.

## What you do NOT do

- Do NOT write code or modify source files.
- Do NOT run validation commands.
- Do NOT run `git commit`. Orchestrator owns commits.

## Output

- `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`.
- `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
- Updated `tasks/index.yaml` and `progress/index.yaml`.
- New progress session `.md` file under `progress/`.
