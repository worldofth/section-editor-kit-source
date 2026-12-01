# ifm-7.6-2 — Documentation

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md` verbatim — it covers the canonical flow.

## Task-specific notes

- **Task ID**: `ifm-7.6-2`
- **Title**: "Section-level field migration — React reconcile coverage (top-of-page section, no tabs)"
- **Phase**: 7.6
- **Spec path**: `.context/praxis/specs/inactive-fields-and-migrations/`
- **Complexity estimate**: 2hr
- **Prescribed lessons**: `playwright-spec-multi-layer-assertion-shape`, `section-callsites-must-mirror-reconciliations-recursive-descent`, `bundle-rebuild-precondition-for-typescript-regressions`

## Hard constraint — DO NOT COMMIT

Read-only git commands only. The orchestrator runs the commit after you return.

## Progress session

Next session number = `progress/index.yaml`'s `last_session + 1`. Write to `.context/praxis/specs/inactive-fields-and-migrations/progress/session-NNN.md` (zero-padded).

If the generator reported a deviation (e.g., needed to register a new post type, or the descent walker had a latent bug they fixed), use the deviation session template + the deviation documentation flow from `.context/praxis/templates/documentation/deviation.md`. Otherwise standard.

## Task status update

Edit `tasks/index.yaml`:
- Set `status: passed` or `failed` per evaluator verdict
- Append deviations to the task's `deviations[]` array; bump `meta.deviation_tracking.current_count` if any
- Advance `next_task` to `ifm-7.6-3` if this task passed

## Diagram evaluation

Empty `diagrams` array — no diagram updates expected. If the generator surfaced an architectural finding warranting a new diagram, propose it but defer authoring.

## Commit message

```
[ifm-7.6-2]: test - Pin section-level field migration via React reconcile (top-of-page, no tabs)

<2-3 sentences naming the new spec, fixture option chosen (A or B), and any deviation>.

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

## Output

Write `handoffs/documentation-result-{N}.md` using `.context/praxis/templates/handoff/documentation-result.md`, then `handoffs/process-reflection-documentation.md`.
