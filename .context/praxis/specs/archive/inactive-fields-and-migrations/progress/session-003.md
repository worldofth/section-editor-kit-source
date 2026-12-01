## Session 3 - 2026-05-14T00:00:00Z

### Task: ifm-1-3 - Top-level lostValues persistence — close fields-based config gap
**Status**: passed
**Complexity**: 1hr

### What was done

The generator implemented a coordinated three-file solution to thread top-level `lostValues` through the data layer for fields-based content types. The implementation follows the `data-layer-context-flow` lesson's requirement that every mutation entry point must observe the extended data shape at load, provider state, and serialisation.

**Load-time reconciliation** (`src/main.tsx`): The `reconcileValues(...)` call now destructures both `values` and `lostValues` from reconciliation. Before reconciliation, the hidden input's parsed JSON is inspected for the wrapper shape `{ values, lostValues }` vs the legacy flat shape. When the wrapper shape is detected, `parsedLostValues` and `reconciledLostValues` are merged into `initialLostValues` — persisted orphans take precedence over newly-detected ones.

**Provider state** (`src/contexts/EditorStateContext.tsx`): Three additions following the existing `setValues` / `values` pattern: `lostValues: ValuesRecord` added to `EditorStateContextValue`, `setLostValues: (lostValues: ValuesRecord) => void` added to the interface, and `initialLostValues?: ValuesRecord` added to `EditorStateProviderProps`. The state initialises via `useState<ValuesRecord>(initialLostValues)`, with `setLostValues` implemented as a direct `useCallback` wrapper around the internal setter — identical pattern to `setValues`. Both `lostValues` and `setLostValues` are included in the `useMemo` context value and its dependency array.

**Serialiser** (`src/components/HiddenInput.tsx`): The component now reads `lostValues` from `useEditorState()` alongside `values`. When `Object.keys(lostValues).length > 0`, `currentJson` is serialised as the wrapper shape `JSON.stringify({ values, lostValues })`; otherwise, the legacy flat shape is used. The `lostValues` key is omitted entirely when empty, preserving backward compatibility — payloads saved before this task are flat shapes without a `values` key, and the detection logic correctly identifies them as legacy.

**Intermediary pass-through** (`src/App.tsx`): A fourth edit bridges `initialLostValues` from `main.tsx` to `EditorStateProvider`. `AppProps` gained `initialLostValues: Record<string, Field>` with JSDoc, and `App()` destructures and passes it to the provider. This is a pure pass-through with no logic.

**Regression test suite** (`src/lib/sectionsDataLayer.test.ts`, `src/components/HiddenInput.test.tsx`): Two round-trip tests in `sectionsDataLayer.test.ts` verify load → reconcile → serialise (wrapper shape) → reload (detect wrapper, extract lostValues) → second reconcile + merge. Four serialiser tests in `HiddenInput.test.tsx` verify the wrapper shape is written when lostValues is non-empty, the flat shape when empty, and that `setLostValues` flows through provider state to re-serialisation. The `renderWithProviders` helper was extended to accept `initialLostValues`.

**File changes**: Six source files plus handoff index edited. 302 insertions across serialisation logic, state management, and tests.

### Decisions Made

- **Merge strategy for round-trip persistence**: When `parsedLostValues` (from the persisted payload) is merged with `reconciledLostValues` (from this load's reconciliation), persisted orphans take precedence. This ensures orphans accumulated across multiple saves survive even when a subsequent reconcile produces no new orphans.

- **Wrapper-shape detection heuristic**: Check for a `values` key whose value is a non-array object. This is the inverse of the serialisation logic (omit `lostValues` when empty, so the presence of a `values` key signals the wrapper shape). The two round-trip tests codify this contract; any future serialisation shape change must update both sites.

- **Omit lostValues when empty, not set to null**: This preserves backward compatibility — payloads saved before this task landed are flat shapes without a `values` key. The detection logic in `main.tsx` correctly identifies them as legacy because they lack the top-level `values` key.

- **Provider state pattern**: `setLostValues` is a direct `useCallback` wrapper around `setLostValuesInternal`, mirroring `setValues` exactly. This makes the mutation entry point explicit and auditable. It differs from a compound setter but is consistent with the existing provider shape.

### Validations

- Type-check: PASS
- Lint: PASS
- Tests: PASS (all Vitest suite tests pass, including the new round-trip and serialiser tests)

### Issues encountered and fixed

None. The generator and evaluator reported clean results (typecheck, lint, test all passed on first run).

### Lessons Applied

**`data-layer-context-flow` (weight 5)** — This task is the canonical use case for the lesson's three entry points:

1. **Load-time reconciliation** (`main.tsx`): The lesson's invariant states the reconciler's return must not be partially discarded. Implementation destructures both `values` and `lostValues` from `reconcileValues(...)`, detects the wrapper shape, and merges persisted orphans with newly-detected ones. The lesson surfaces as "every reconciliation entry point must observe the extended data shape."

2. **Provider state** (`EditorStateContext.tsx`): The lesson requires every mutation entry point to observe the extended shape. Implementation adds `lostValues` and `setLostValues` to the context value, following the existing `setValues` / `values` pattern. The setter is implemented as a direct `useCallback` wrapper, making the entry point explicit and auditable — any component holding a reference to `setLostValues` from context is a documented mutation site the lesson covers.

3. **Serialiser** (`HiddenInput.tsx`): The lesson warns that unit tests miss silent data loss — only a browser save → reload cycle would catch a missing serialiser step. The implementation serialises to the wrapper shape `{ values, lostValues }` when lostValues is non-empty, with the `lostValues` key omitted entirely when empty (backward-compatible). The round-trip Vitest test exercises serialise → reload → reconcile without a browser, pinning the regression net the lesson mandates.

The generator's handoff named each of the three entry points and described the specific decision per entry point, surfacing the lesson's discipline at authoring time, generation time, and evaluation time.

### Next action

- Phase 2's `InactiveFieldsPanel` (ifm-2-1) will be the end-to-end browser canary. Phase 1 has pinned the data layer persistence at Vitest level; Phase 2 surfaces the orphans via UI and adds user-facing delete action via `setLostValues`.

---
