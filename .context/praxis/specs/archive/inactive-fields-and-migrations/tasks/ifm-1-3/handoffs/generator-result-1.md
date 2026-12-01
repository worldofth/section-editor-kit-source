# Generator Result — ifm-1-3: Top-level lostValues persistence (fields-based config)

## What was implemented

Three coordinated edits threaded top-level `lostValues` end-to-end through the data layer: from pre-mount reconciliation, through provider state, to the serialised hidden input. A fourth edit (App.tsx) was required as an intermediary to bridge the `main.tsx` → `EditorStateProvider` prop chain.

**1. `src/main.tsx` — stop discarding top-level lostValues at load time**

The `reconcileValues(...)` call was changed to destructure both `values` and `lostValues` (named `initialValues` and `reconciledLostValues`). Before calling `reconcileValues`, the hidden input's parsed JSON is now inspected for the new wrapper shape `{ values, lostValues }` vs the legacy flat shape. When the wrapper shape is detected, `parsedValues` and `parsedLostValues` are extracted from their respective keys. Legacy payloads (no `values` key at the top level) fall through unchanged. After reconciliation, `parsedLostValues` and `reconciledLostValues` are merged into `initialLostValues` — persisted orphans take precedence over newly-detected ones, but new keys are added alongside.

**2. `src/App.tsx` — thread initialLostValues through the provider composition**

`AppProps` gained `initialLostValues: Record<string, Field>` (with JSDoc). `App()` destructures the new prop and passes it to `<EditorStateProvider initialLostValues={initialLostValues}>`. This is a pure pass-through; no logic lives here.

**3. `src/contexts/EditorStateContext.tsx` — extend provider state shape**

Three additions following the existing `setValues` / `values` pattern:

- `lostValues: ValuesRecord` added to `EditorStateContextValue` (with JSDoc explaining Phase 2 will surface these in an InactiveFieldsPanel).
- `setLostValues: (lostValues: ValuesRecord) => void` added to the interface (JSDoc explains Phase 2's delete action will call this).
- `initialLostValues?: ValuesRecord` added to `EditorStateProviderProps`.
- `useState<ValuesRecord>(initialLostValues)` initialises the `lostValues` state alongside the existing `values` state.
- `setLostValues` callback implemented as `useCallback(() => setLostValuesInternal(...), [])` — mirrors `setValues` exactly.
- Both `lostValues` and `setLostValues` included in the `useMemo` context value and its dependency array.

**4. `src/components/HiddenInput.tsx` — extend serialiser**

The component now reads `lostValues` from `useEditorState()` alongside `values`. When `Object.keys(lostValues).length > 0`, `currentJson` is serialised as the wrapper shape `JSON.stringify({ values, lostValues })`; otherwise, the legacy flat shape `JSON.stringify(values)` is used. The `lostValues` key is omitted entirely when empty, so existing posts (flat shape) parse cleanly on reload. Dev-mode logging extended to log top-level lostValues when present, and the `previousJsonRef.current` parsing logic was updated to extract `values` from the wrapper shape (not treat the entire parsed JSON as a `ValuesRecord`) to keep `computeDiff` correct. The `useEffect` dependency array was updated to include `lostValues` and `hasTopLevelLostValues`.

**PHP read path confirmation**

`PostMeta.php` stores `_wce_data` verbatim via `update_post_meta` and returns it verbatim via `get_post_meta`. The `save()` method validates only that the payload is valid JSON (`json_decode` + `json_last_error`), then stores it unmodified. No shape validator exists. Adding a top-level `lostValues` key to the JSON payload passes through transparently — confirmed shape-permissive.

**5. Tests**

`src/lib/sectionsDataLayer.test.ts` — two regression tests added to the existing `describe('orphaned values (lostValues)', ...)` block:
- Round-trip test: exercises load → reconcile → serialise (wrapper shape) → reload (detect wrapper, extract parsedLostValues) → second reconcile + merge → asserts orphans are intact.
- Legacy flat payload test: verifies the detection logic's else branch treats a flat payload correctly and produces no spurious lostValues.

`src/components/HiddenInput.test.tsx` — four serialiser tests added:
- Flat shape is written when `lostValues` is empty (legacy compatibility guard).
- Wrapper shape `{ values, lostValues }` is written when `lostValues` is non-empty.
- `setLostValues` flows through provider state and causes HiddenInput to re-serialise with the updated lostValues record.
- `renderWithProviders` helper extended to accept `initialLostValues`.

## Files changed

- `/data/projects/wp-component-editor/src/main.tsx` — Wrapper-shape detection on parsed payload; destructure both `values` and `lostValues` from `reconcileValues`; merge into `initialLostValues`; pass to `App`.
- `/data/projects/wp-component-editor/src/App.tsx` — Added `initialLostValues` prop to `AppProps` and `App()`; threads it into `<EditorStateProvider>`.
- `/data/projects/wp-component-editor/src/contexts/EditorStateContext.tsx` — Added `lostValues` and `setLostValues` to the interface, provider state, `useState` initialisation, `useCallback` setter, and `useMemo` context value.
- `/data/projects/wp-component-editor/src/components/HiddenInput.tsx` — Reads `lostValues` from context; serialises to wrapper shape when non-empty; updated dev-mode diff parsing; extended `useEffect` dependency array.
- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.test.ts` — Two new round-trip regression tests in the `orphaned values (lostValues)` describe block.
- `/data/projects/wp-component-editor/src/components/HiddenInput.test.tsx` — Four new serialiser-level tests; `renderWithProviders` extended to accept `initialLostValues`.

## Deviations

One structural deviation from the three-edit plan: `App.tsx` required a fourth edit to bridge the `initialLostValues` prop through the provider composition. The prompt described the chain as main.tsx → EditorStateProvider, but App.tsx sits between them in the real component tree. The edit is a pure pass-through prop addition with no logic; it follows the same pattern as `initialValues` already uses. Surfaced here for coordination visibility.

No deviation on the per-section lostValues recursion (`countLostValuesInSections`). The function was not touched — the new top-level lostValues is a sibling of `values` in the serialised payload and a separate state slice in the provider, fully orthogonal to the per-section path.

## Coordination notes

**Phase 2 consumer contract.** `setLostValues` is now available on the context. Phase 2's `InactiveFieldsPanel` / delete action can call `setLostValues(omit(lostValues, key))` to remove an entry and have HiddenInput pick it up on the next render cycle. The setter is intentionally not surfaced via any button or user-facing path in Phase 1.

**Wrapper shape detection is symmetric.** The detection logic in `main.tsx` (check for a `values` key whose value is a non-array object) is the inverse of the serialisation logic in `HiddenInput.tsx`. Any future change to the serialisation shape must update both sites. The two round-trip regression tests in `sectionsDataLayer.test.ts` codify this contract at the data-layer level; the serialiser tests in `HiddenInput.test.tsx` codify it at the component level.

## Lessons applied

**`data-layer-context-flow` (weight 5) — three entry points threaded, with specific decision per entry point:**

1. **Load-time reconciliation (`main.tsx`):** The lesson's invariant states the reconciler's return must not be partially discarded. Decision: destructure both `values` and `lostValues` from `reconcileValues(...)`, merge `parsedLostValues` (from the persisted payload) with `reconciledLostValues` (from this load's reconciliation). Merging rather than replacing ensures orphans accumulated across multiple saves survive even when a subsequent reconcile produces no new orphans.

2. **Provider state (`EditorStateContext.tsx`):** The lesson requires every mutation entry point to observe the extended shape. Decision: `setLostValues` was implemented as a direct `useCallback` wrapper around `setLostValuesInternal` — identical pattern to `setValues` — rather than reaching into state directly or building a compound setter. This makes the entry point explicit and auditable: any component that holds a reference to `setLostValues` from context is a documented mutation site that the lesson's discipline covers.

3. **Serialiser (`HiddenInput.tsx`):** The lesson warns that unit tests miss silent data loss; only a browser save → reload cycle would catch a missing serialiser step. Decision: the wrapper shape `{ values, lostValues }` is the serialised form when lostValues is non-empty, with the `lostValues` key omitted entirely when empty. The omission-not-null decision was made to preserve backward compatibility — payloads saved before this task landed are flat shapes without a `values` key, and the detection logic in `main.tsx` correctly identifies them as legacy. The Vitest-level round-trip test in `sectionsDataLayer.test.ts` is the regression net the lesson mandates: it exercises the full serialise → reload → reconcile cycle without a browser.
