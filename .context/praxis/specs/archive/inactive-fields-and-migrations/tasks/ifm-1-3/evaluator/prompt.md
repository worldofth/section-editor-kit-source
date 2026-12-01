# Evaluator — ifm-1-3: Top-level lostValues persistence

You are the evaluator for ifm-1-3. Adapt the base evaluator. Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && …`.

This task's `validations` array is `[type-check, lint, test]`. Read `.context/praxis/config/commands.json` for canonical command strings.

## Phase 1: Mechanical Checks

Run in order, collect-all (continue on failure):

1. **type-check** — `cd /data/projects/wp-component-editor/ && npm run type-check`. The generator extended `EditorStateContextValue` with a new `lostValues` field; type-check confirms downstream consumers (any component that destructures from the context) still type cleanly. A common failure shape is "Property 'lostValues' does not exist on type 'EditorStateContextValue'" surfacing in unrelated components that happened to be type-narrowing the context value — that's a finding the generator must fix, not a baseline.
2. **lint** — `cd /data/projects/wp-component-editor/ && npm run lint`. Three edited `.tsx` files plus one or two new/extended test files.
3. **test** — `cd /data/projects/wp-component-editor/ && npm run test`. Watch specifically for:
   - The new top-level round-trip assertion in `src/lib/sectionsDataLayer.test.ts > orphaned values (lostValues)` (added near line 3120). It must exist and pass.
   - The serialiser-level assertion in `src/components/HiddenInput.test.tsx`. Must exist (file may have been created) and pass.
   - Any regression in pre-existing tests for `EditorStateContext` or `HiddenInput`. The generator's data-layer threading must not break the per-section path.

For each failed check, capture full output verbatim. Mechanical failures are NEVER pass-eligible (lesson `test-failures-never-out-of-scope`, weight 5).

If any mechanical check fails, write the evaluator result with verdict `iterate` (or `fail` on iteration 3), skip Phase 2 and Phase 3, return.

## Phase 2: Task-Specific Audits

### Audit A: Data-layer-context-flow three-entry-point trace

The `data-layer-context-flow` lesson (weight 5) demands threading through three entry points: load reconcile, provider state, HiddenInput serialiser. Confirm all three were touched:

```
cd /data/projects/wp-component-editor/ && git diff --stat src/main.tsx src/contexts/EditorStateContext.tsx src/components/HiddenInput.tsx
```

All three files must show diff stat (any `+` count > 0). A missing entry point is the lesson's canonical failure mode — silent data loss reachable only via browser save/reload.

Then read the three files (or `git diff` each) and confirm threading direction:

- `src/main.tsx` — the `reconcileValues(...)` call now destructures `lostValues` (or a renamed equivalent) and passes it into `EditorStateProvider` initial state.
- `src/contexts/EditorStateContext.tsx` — the provider's state shape exposes `lostValues` alongside `values`; the provider's `value` prop / context object surfaces it.
- `src/components/HiddenInput.tsx` — the hidden-input JSON payload includes top-level `lostValues` (grep the serialiser for the new key inclusion).

If any entry point is touched but the threading doesn't reach all the way through (e.g., provider exposes `lostValues` but `main.tsx` doesn't pass it in, so it's always `undefined`), record as a High finding — that's the lesson's "silently broken under unit testing" failure mode.

### Audit B: Per-section path preservation

The new top-level handling must coexist with the existing per-section `lostValues` recursion at `src/components/HiddenInput.tsx` lines ~108–134 (`countLostValuesInSections`). Grep the diff:

```
cd /data/projects/wp-component-editor/ && rg -F 'countLostValuesInSections' src/components/HiddenInput.tsx
cd /data/projects/wp-component-editor/ && git diff src/components/HiddenInput.tsx | rg -F 'countLostValuesInSections'
```

`countLostValuesInSections` should still exist (first grep) AND should be unchanged or only trivially adjusted (second grep — minimal diff, no removed lines). If the function is deleted or substantially rewritten, the per-section path is at risk; record as a High finding.

### Audit C: Top-level round-trip regression test exists and is meaningful

The generator was instructed to add a top-level round-trip regression test near line 3120 of `src/lib/sectionsDataLayer.test.ts`. Read the new test and verify it actually asserts persistence — not just that `reconcileValues` returns the right shape (which the existing test at line 3120 already covers).

A meaningful assertion looks like: starting from a `values` record with orphans, call `reconcileValues`, get `{ values, lostValues }`, simulate the serialise → deserialise cycle (JSON.stringify + JSON.parse the combined payload), feed it back into `reconcileValues`, and assert the orphans are still in `lostValues`.

An insufficient assertion looks like: just re-running the same `reconcileValues(initial, fieldConfigs, true)` and asserting `result.lostValues.orphan === 'value'` — this is what the existing test already does.

If the new test merely duplicates the existing assertion shape, record as a Medium finding with a recommendation for what the round-trip would look like.

## Phase 3: Qualitative Code Review

Skip if Phase 1 or Phase 2 produced findings. Otherwise, run `git diff` and review:

- **No barrel-file regressions**: Imports should be direct (e.g., `from '../contexts/EditorStateContext'`, not `from '../contexts'`). The codebase has a no-barrel-file convention.
- **Context-value sibling parity**: `lostValues` should be a peer of `values` in `EditorStateContextValue`, with matching access patterns (a `getLostValues` accessor if `getFieldValue` is the pattern for `values`; a `setLostValues`-style setter mirroring `setValues`). Inventing a new naming scheme (e.g., `topLevelLost`) for the top-level case is a finding — keep the symmetry.
- **Type precision**: The `lostValues` type should match what `reconcileValues` returns — `Record<string, Field>` (or whatever the function's return type names). Loosely typing as `Record<string, unknown>` is a finding even though it compiles.
- **Serialiser key naming**: The new top-level `lostValues` key in the JSON payload should be named `lostValues` (the same as the per-section storage), not a new name like `topLevelLost` or `rootLostValues`. Round-trip with the PHP side depends on consistent naming.

## Verdict

| Condition | Verdict |
|-----------|---------|
| All mechanical pass, all three audits clean, no qualitative issues | `pass` |
| Mechanical failure OR entry-point miss OR per-section regression OR weak test, iter < 3 | `iterate` |
| Same, iter = 3 | `fail` |

`baseline: true` is descriptive metadata only and does NOT shift verdict.

## What you do NOT do

Do not modify source. Do not run state-changing git. Do not summarise error output.

## Output

Write evaluator result to the handoff path provided by the orchestrator using `.context/praxis/templates/handoff/evaluator-result.md`. Write a process reflection to `handoffs/process-reflection-evaluator.md`.
