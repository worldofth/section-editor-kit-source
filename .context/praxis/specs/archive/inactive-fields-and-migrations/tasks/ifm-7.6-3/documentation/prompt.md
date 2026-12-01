# ifm-7.6-3 — Documentation

You are the documentation step. The task may have surfaced an architectural finding plus runtime fix; use the **deviation documentation flow** (`.context/praxis/templates/documentation/deviation.md`) verbatim.

## Task-specific notes

- **Task ID**: `ifm-7.6-3`
- **Title**: "Content-type field inside a tab — both runners (canonical coverage gap; may surface architectural finding)"
- **Phase**: 7.6
- **Spec path**: `.context/praxis/specs/inactive-fields-and-migrations/`
- **Complexity estimate**: 4hr
- **Requires human review**: true
- **Prescribed lessons**: `section-callsites-must-mirror-reconciliations-recursive-descent`, `playwright-spec-multi-layer-assertion-shape`, `cross-source-schema-parity`, `bundle-rebuild-precondition-for-typescript-regressions`

## Hard constraint — DO NOT COMMIT

Read-only git. Orchestrator commits.

## Progress session — deviation variant

Use the deviation session template from `.context/praxis/templates/session.md`. Even if the generator's outcome was A (no production code changes), the task is architecturally significant enough that the deviation-template's Disposition Shifts section captures load-bearing observations about what FR-5's contract-vs-reality status was at task-execution time.

If outcome was B or C, the deviation section should:
- Name the divergence (which runner failed; what the symptom was)
- Quote the runtime fix verbatim (file paths, function names, change shape)
- Name the cross-source parity status post-fix (verified byte-identical via Vitest + PHPUnit + sha256 mount check)
- Name the impact on existing fixtures (16 cases must remain green)
- Flag any open follow-ups (e.g., if the fix touched a helper shared with other contracts, are those still safe?)

## Task status update

Edit `tasks/index.yaml`:
- `status: passed` or `failed` per evaluator
- Append deviation entries (likely multiple — fixture additions, possible runtime fix, possible Playwright spec discovery)
- Bump `meta.deviation_tracking.current_count` and add task to `tasks_with_deviations`
- Advance `next_task` to `ifm-7.6-4` if passed

## Diagram evaluation

Empty `diagrams` in task config. If the runtime fix touched architectural code (path-traversal helpers), evaluate whether `architecture/reconciliation-flow.md` or a new diagram should reflect the FR-5 contract status. Propose the diagram update but defer authoring to a dedicated task.

## Commit message

Variant A (no runtime fix, outcome A):

```
[ifm-7.6-3]: test - Extend cross-runner parity to content-type field migrations in tabs

<2-3 sentences: new parity cases added; Playwright spec choice; verification of FR-5 contract>.

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

Variant B (with runtime fix):

```
[ifm-7.6-3]: fix - Close cross-source parity hole for tabs path traversal in migration runner

<2-3 sentences: which runner was failing; what the fix was; both runners now byte-identical>.

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

Variant C (paused for human review):

```
[ifm-7.6-3]: test - Surface FR-5 contract gap via cross-runner parity coverage

<2-3 sentences: both runners failing; fix scope deferred to phase reviewer; failing assertion in place as canary>.

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

## Output

`handoffs/documentation-result-{N}.md` per template, then `handoffs/process-reflection-documentation.md`.
