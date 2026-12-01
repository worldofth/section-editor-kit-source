# Documentation — ifm-1-3: Top-level lostValues persistence

You are the documentation step for ifm-1-3. Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. This task-specific prompt names parameters and task-specific notes.

## Context the orchestrator hands you

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-1-3`
- `task_title`: "Top-level lostValues persistence — close fields-based config gap"
- `task_complexity`: 1hr
- `prescribed_lessons`: `[data-layer-context-flow]`
- `diagrams`: `[architecture/reconciliation-flow.md, architecture/crud-operations.md]`

## Task-specific notes

1. **Diagram evaluation (Step 4)**: This task touches reconciliation flow (the top-level `lostValues` path now legible) and crud operations (the HiddenInput serialiser extended). Both diagrams are listed and SHOULD be evaluated:
   - `architecture/reconciliation-flow.md` — likely minor update needed (or invoke `/mermaid-diagram update-status … outdated` if uncertain) to surface the new top-level lostValues propagation path. The reconciler itself didn't change shape — the *use* of its return changed — so this may be a clarification, not a structural shift.
   - `architecture/crud-operations.md` — likely minor update needed to show top-level lostValues entering the serialised JSON payload. Read the diagram, assess, and call the appropriate `/mermaid-diagram` slash-command per Step 4 of the standard documentation template.

2. **Lesson application surfacing**: This task is the canonical use case for `data-layer-context-flow` (weight 5). The session prose should name each of the three entry points the generator threaded — load reconcile, provider state, HiddenInput serialiser — and surface the generator's specific lessons-applied citations under "Lessons Applied". A generic "applied the lesson" with no per-entry-point evidence is a session-quality gap; surface in your documentation-result handoff under any session-quality concerns.

3. **Assumption Validation Log**: No A-row maps directly to top-level lostValues persistence (the seven A-rows in spec.md are scoped to other validations). Skip Step 3a unless the generator's handoff names new evidence for an A-row.

## Commit message

```
[ifm-1-3]: fix - Persist top-level lostValues for fields-based config

Closes the fields-based content-type persistence gap at the top level.
Previously, src/main.tsx destructured reconcileValues' return as
`{ values: initialValues }` and silently dropped lostValues; this commit
threads the second return value through three data-layer entry points
per the data-layer-context-flow lesson:

- src/main.tsx — destructure both values and lostValues from
  reconcileValues, pass both into EditorStateProvider's initial state
- src/contexts/EditorStateContext.tsx — extend the provider state shape
  to carry top-level lostValues alongside values
- src/components/HiddenInput.tsx — include top-level lostValues in the
  serialised JSON payload alongside the existing per-section recursion

Regression test pinned in sectionsDataLayer.test.ts; the per-section
lostValues recursion at countLostValuesInSections is unchanged. UI
surfacing of the orphans lands in Phase 2 (InactiveFieldsPanel).

Records session-NNN in the spec progress index.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

If the task failed, switch to `[ifm-1-3]: chore - Mark failed: <one-line failure summary>`.

## Standard procedure

Follow `.context/praxis/templates/documentation/standard.md` end-to-end: write session, update progress index, update tasks index, run assumption-log audit (likely no changes), skip Step 3b unless the generator reported deviations, run Step 4 to evaluate the two listed diagrams (the slash-command pattern is the canonical entry point), craft the commit message, write the documentation-result handoff, write the process reflection. Hard constraint: do NOT run any state-changing git command.
