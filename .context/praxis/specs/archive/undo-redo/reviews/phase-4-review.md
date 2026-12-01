# Code Review: undo-redo - Phase 4: Patch Infrastructure

## Summary

Phase 4 introduces the undo/redo patch infrastructure across three tasks. Task ur-4-1 added `enablePatches()` calls at all three entry points (production, dev harness, test setup) and created five `WithPatches` variants of the existing mutation functions in `sectionsDataLayer.ts`. Task ur-4-2 built a pure `historyManager` module with a ring buffer, coalescing logic, and a dirty-section watermark API. Task ur-4-3 created the `HistoryProvider` React context and wired it into `EditorStateProvider` via mutable refs, bridging the pure history module into the component tree. The `App.tsx` provider hierarchy was updated to place `HistoryProvider` between `EditorStateProvider` and `ValidationProvider`.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/lib/sectionsDataLayer.ts` | +169 (5 WithPatches variants, Patch re-export) | WARN |
| `src/lib/historyManager.ts` | +161 (new, factory + interfaces) | WARN |
| `src/contexts/EditorStateContext.tsx` | +130/-14 (WithPatches wiring, internal API) | WARN |
| `src/contexts/HistoryContext.tsx` | +93 (new, provider + hook) | PASS |
| `src/App.tsx` | +5/-3 (HistoryProvider in hierarchy) | PASS |
| `src/main.tsx` | +3 (enablePatches) | PASS |
| `src/dev/DevApp.tsx` | +3 (enablePatches) | PASS |
| `src/test/setup.ts` | +3 (enablePatches) | PASS |
| `src/lib/historyManager.test.ts` | +433 (new, 31 tests) | PASS |
| `src/lib/sectionsDataLayer.test.ts` | +137 (6 WithPatches tests) | PASS |

## Issues by Severity

### Critical

None.

### High

**H1. Subscription callbacks not fired during undo/redo (EditorStateContext.tsx:209-212)**

The `_applyPatchesInternal` function applies Immer patches to the sections state but does not invoke the subscription callbacks that `updateField` manually fires at lines 197-201. The `subscribe` mechanism is used by `useFieldVisibility` (the `showWhen` feature) to listen for sibling field value changes. When an undo/redo operation reverses a field update that controls another field's visibility, the `showWhen` subscriber never receives the value change notification, leaving the dependent field in its pre-undo visibility state until the next React re-render triggered by unrelated activity.

This is not a blocking issue for Phase 4 since undo/redo is not yet user-facing (Phase 5 wires the operations, Phase 6 adds UI), but it must be addressed before Phase 5 completes to avoid a confusing UX where undo changes a field value but the visibility of dependent fields does not update.

**H2. Coalescing key inconsistency between EditorStateContext and historyManager tests (EditorStateContext.tsx:192)**

The `updateField` callback in EditorStateContext uses `path.join('.')` as the coalescing key, which for a path like `[0, 'title']` produces `"0.title"`. The session notes and historyManager tests use keys prefixed with `"field:"` (e.g., `"field:0.title"`), and the spec describes the pattern as `field:{sectionIndex}:{fieldPath}`. Section operations use the `"section:"` prefix, and the history manager's `isSectionOperation` check relies on keys starting with `"section:"` to disable coalescing.

While the current code works correctly (field keys like `"0.title"` will never start with `"section:"` so coalescing behaves as intended), the inconsistency between test keys (`field:0.title`) and actual production keys (`0.title`) means the tests do not exercise the exact key format the production code produces. More importantly, if a future field handle ever started with `"section"` (unlikely but possible), the coalescing exclusion would incorrectly trigger.

### Medium

**M1. `getEntries()` returns internal array reference (historyManager.ts:129-131)**

The `getEntries()` method returns the `entries` array directly rather than a shallow copy. External consumers (like `HistoryContext.tsx` at line 79) receive a mutable reference to the history manager's internal state. Any accidental mutation by a consumer would corrupt the history stack. Additionally, the coalescing logic in `push()` mutates existing entries in-place (lines 79-85), meaning a consumer holding a reference from a previous `getEntries()` call would see their entry objects change unexpectedly.

In practice this is currently safe because the only consumer is the HistoryProvider which reads the entries for its context value and does not mutate them. However, the live preview spec will also consume history data, and the exposed API does not communicate the "do not mutate" contract.

**M2. Duplicated mutation logic across produce and produceWithPatches variants (sectionsDataLayer.ts:876-1033)**

Each of the five `WithPatches` variants duplicates the entire mutation recipe from its `produce`-based counterpart. This is 167 lines of duplicated logic. The session notes acknowledge this as a deliberate trade-off to keep functions self-contained, and the recipes are stable, but any future bug fix or behavioral change to a mutation recipe must be applied in two places. A shared recipe function extracted from each pair would eliminate this risk without adding significant complexity.

**M3. `HistoryState` interface is exported but unused (historyManager.ts:17-22)**

The `HistoryState` interface is defined and exported but never imported or referenced anywhere in the codebase. It appears to be a forward-looking type for consumers that want a snapshot of history state, but without any consumer it is dead code.

**M4. `isUndoRedoRef` guard relies on synchronous timing (EditorStateContext.tsx:209-212)**

The `_applyPatchesInternal` function sets `isUndoRedoRef.current = true`, calls `setSectionsInternal`, then immediately sets it back to `false`. This works because React state updater functions execute synchronously within `setSectionsInternal`, so the `WithPatches` variants are not called during undo/redo. However, if React ever batched or deferred the updater (as it can do in concurrent mode features), the guard could be cleared before the updater runs. In the current React 18 usage with `StrictMode` and no `startTransition` calls, this is safe, but it is worth noting as a fragile timing assumption.

### Low

**L1. `updateField` coalescing key does not include the `field:` prefix (EditorStateContext.tsx:192)**

Related to H2, the session-16 notes describe the key format as `field:{sectionIndex}:{fieldPath}`, but the implementation uses `path.join('.')`. Adding the `field:` prefix would make the key format self-documenting and consistent with the `section:` prefix convention, though it is not functionally required.

**L2. `enablePatches()` called redundantly in test setup and test file (setup.ts:4, sectionsDataLayer.test.ts)**

The `enablePatches()` call in `src/test/setup.ts` runs for all test files, making the additional `enablePatches()` call at the top of `sectionsDataLayer.test.ts` redundant. It is harmless (Immer handles multiple calls gracefully) but adds noise. The test file was likely written before the global setup call was added.

**L3. `HistoryProvider` context value is reconstructed on every version bump (HistoryContext.tsx:74-82)**

The context value object containing `canUndo`, `canRedo`, `entries`, and `pointer` is reconstructed inline every render. Since `bump()` triggers a re-render on every mutation and every undo/redo, all consumers of `useHistory()` re-render even if only `canUndo` changed. Wrapping the value in `useMemo` keyed to the version counter would not help since the values change on every bump. This is acceptable for the current consumer count but worth noting for Phase 6 when the history panel UI will be a heavier consumer.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | Not run | eslint requires sandbox approval; visual inspection shows no lint issues |
| Tests | PASS | 1134 tests across 77 files, 0 failures |
| Build | Not run | not required for infrastructure-only changes |

## What's Good

The architecture cleanly separates concerns: `historyManager.ts` is a pure module with no React dependencies, `HistoryContext.tsx` is a thin React bridge, and `EditorStateContext.tsx` captures patches at the mutation boundary without leaking history knowledge into the data layer. The factory function pattern for the history manager is consistent with the existing `sectionsDataLayer.ts` conventions.

The ref-based communication between `EditorStateProvider` and `HistoryProvider` is an elegant solution to the circular dependency problem. The `HistoryProvider` sits below `EditorStateProvider` in the tree (consuming editor state) but registers callbacks upward via refs, avoiding prop drilling or event systems.

The coalescing implementation correctly handles all edge cases: same-key merging within the time window, break on key change, break on window expiry, and explicit exclusion of section-level operations. The inverse patch concatenation order (newest first) ensures correct reversal of coalesced edits.

The test suite for `historyManager.ts` is thorough at 31 tests covering all public API methods, boundary conditions, coalescing variants, ring buffer eviction, branch discard, and dirty-section tracking. The use of fake timers makes the coalescing tests deterministic.

The `WithPatches` test suite correctly validates state equivalence between the original `produce` functions and the new `produceWithPatches` variants, which catches any drift between the duplicated implementations.

## Recommendations

1. Address H1 (subscription callbacks during undo/redo) as a Phase 5 concern. The `_applyPatchesInternal` function needs to fire subscription notifications for any paths that were affected by the applied patches. This could be done by iterating the patches to extract affected paths and firing the corresponding subscription callbacks, or by using a more general approach where sections state changes always trigger subscription notifications.

2. Normalize the coalescing key format (H2/L1) to include the `field:` prefix. This is a small change in `EditorStateContext.tsx` line 192: change `path.join('.')` to `'field:' + path.join('.')`. The historyManager tests already use this format so they would then match production behavior.

3. Consider extracting shared recipe functions to reduce the duplication in M2. Each pair (e.g., `updateField` and `updateFieldWithPatches`) could share a recipe function, with `updateField` calling `produce(sections, recipe)` and `updateFieldWithPatches` calling `produceWithPatches(sections, recipe)`. This can be done as a Phase 7 polish task if not wanted now.

4. Remove the unused `HistoryState` export (M3) or add a comment indicating it is reserved for Phase 6's history panel component.

5. Return a shallow copy from `getEntries()` (M1) to prevent accidental mutation of internal state. A simple `return [...entries]` would suffice, though the entry objects themselves would still be shared references.

## Recommendation: APPROVE

The Phase 4 implementation is solid and well-tested. The patch infrastructure, history manager, and React integration layer are architecturally sound and ready to support the undo/redo operations in Phase 5. The high-severity issue H1 (subscription callbacks during undo/redo) is real but does not manifest until undo/redo is user-facing in Phase 5/6, giving time to address it as part of the upcoming work. The coalescing key inconsistency (H2) is a correctness-adjacent concern that should be fixed before Phase 5 to ensure test fidelity. No critical issues were found.
