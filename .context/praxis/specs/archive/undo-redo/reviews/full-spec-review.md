# Code Review: undo-redo -- Full Spec Review

## Summary

This review covers the entire undo-redo spec implementation across all 8 phases (1, 2, 2.5, 3, 4, 5, 6, 7), comprising 23 tasks, 24 sessions, 3 deviations, and roughly 7,000 lines of additions across 119 files. The spec delivered three interrelated capabilities: a data model refactor that converts compound fields from JSON-stringified storage to real object storage, a patch-based change tracking system built on Immer's `produceWithPatches`, and an undo/redo UI with keyboard shortcuts and a browsable history panel.

All 23 tasks passed validation. The final codebase has 1,193 JS tests (81 files) and 80+ PHP tests, all passing. Type-checking, linting, and production builds all succeed cleanly.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/types/index.ts` | +49 (TaggedTabsValue, CompoundValue, Field union, null) | PASS |
| `src/lib/sectionsDataLayer.ts` | +206/-61 (WithPatches variants, COMPOUND_*_TYPES, isTabsValue, reconciliation) | PASS |
| `src/lib/historyManager.ts` | +182 (new: ring buffer, coalescing, watermark API) | PASS |
| `src/contexts/EditorStateContext.tsx` | +126/-29 (WithPatches mutations, onMutationRef, isUndoRedoRef, applyPatchesInternal) | PASS |
| `src/contexts/HistoryContext.tsx` | +108 (new: HistoryProvider, useHistory) | PASS |
| `src/hooks/useUndoRedoShortcuts.ts` | +35 (new: keyboard shortcut hook) | PASS |
| `src/components/EditorToolbar.tsx` | +31/-15 (undo/redo buttons, history panel) | PASS |
| `src/components/HistoryPanel.tsx` | +65 (new: browsable history dropdown) | PASS |
| `src/components/fields/FieldRenderer.tsx` | +29/-10 (compound field dispatch path) | PASS |
| `src/components/fields/LinkField.tsx` | +25/-20 (object storage refactor) | PASS |
| `src/components/fields/BlockPaddingField.tsx` | +36/-25 (object storage refactor) | PASS |
| `src/components/fields/RepeaterField.tsx` | +46/-38 (object storage refactor) | PASS |
| `src/components/fields/ImageField.tsx` | +23/-15 (object storage refactor) | PASS |
| `src/components/fields/FileField.tsx` | +23/-15 (object storage refactor) | PASS |
| `src/components/fields/GalleryField.tsx` | +44/-27 (object storage refactor) | PASS |
| `src/components/fields/AddressField.tsx` | +26/-17 (object storage refactor) | PASS |
| `src/components/fields/MapField.tsx` | +29/-18 (object storage refactor) | PASS |
| `src/components/fields/LocationField.tsx` | +36/-23 (object storage refactor) | PASS |
| `src/components/fields/PostObjectField.tsx` | +20/-15 (object storage refactor) | PASS |
| `src/components/fields/TaxonomyField.tsx` | +44/-30 (object storage refactor) | PASS |
| `src/components/fields/UserField.tsx` | +20/-15 (object storage refactor) | PASS |
| `src/components/fields/MenuField.tsx` | +20/-15 (object storage refactor) | PASS |
| `src/components/fields/types.ts` | +7 (CompoundFieldProps alias) | PASS |
| `src/App.tsx` | +14/-7 (HistoryProvider in tree, shortcuts hook) | PASS |
| `src/main.tsx` | +3 (enablePatches import) | PASS |
| `src/test/setup.ts` | +3 (enablePatches for test env) | PASS |
| `site/web/app/themes/sage/app/helpers.php` | +19/-4 (wce_resolve_attachment_id) | PASS |
| `site/.../content-22.blade.php` | +1/-2 (remove json_decode) | PASS |
| `site/.../SectionRendererTest.php` | +93 (compound value PHP tests) | PASS |
| `src/lib/historyManager.test.ts` | +515 (31 tests) | PASS |
| `src/contexts/HistoryContext.test.tsx` | +514 (14 tests) | PASS |
| `src/integration/UndoRedo.integration.test.tsx` | +716 (17 tests) | PASS |
| `src/hooks/useUndoRedoShortcuts.test.ts` | +111 (9 tests) | PASS |
| `src/components/HistoryPanel.test.tsx` | +167 (7 tests) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: `_applyPatchesInternal` subscription notification uses patch.value, which may be undefined for `remove` ops.**

In `EditorStateContext.tsx` lines 176-182, the subscription notification after undo/redo iterates patches and fires `cb(patch.value)`. Immer's `remove` operation patches have `op: "remove"` with no `value` property, so `patch.value` will be `undefined`. For showWhen visibility, this means the subscribed callback receives `undefined` instead of the actual post-undo value. This is a correctness concern for showWhen fields that depend on values modified by section remove/move operations. In practice, section-level operations change array indices, not individual field values, so the showWhen subscription paths (which are field-level like `0.alignment`) are unlikely to match the patch paths (which are section-level like `0`). The risk is low but the code is fragile. A more robust approach would re-read the value from the new state rather than relying on `patch.value`.

**M2: History description for compound field changes is generic.**

When a compound field like LinkField calls `onChange(nextObject)`, the EditorStateProvider records the description as `Update cta` (using the field handle). For sub-field-level changes driven by individual `updateField` calls with sub-paths like `[0, 'cta', 'label']`, the description would correctly be `Update label`. However, the compound fields that manage their own internal state (LinkField, ImageField, etc.) call `onChange` with the full object, producing `updateField([0, 'cta'], entireObject)`. This means the coalescing key is `field:0.cta` for all sub-field changes within that compound field, and the history description doesn't distinguish between "changed link label" and "changed link URL." This is by design -- compound fields fire a single onChange with the whole object -- but it reduces the informativeness of the history panel for these fields.

**M3: `formatRelativeTime` in HistoryPanel uses `Date.now()` at render time without refresh.**

The relative time labels ("5s ago", "2m ago") in the history panel are computed once during render and never update. If the panel stays open, the times become stale. This is minor UX polish -- closing and reopening the popover refreshes them -- but worth noting for a future improvement.

### Low

**L1: `getEntries()` returns a shallow copy, exposing mutation surface.**

`historyManager.getEntries()` at line 150 returns `[...entries]`, which is a new array but the entry objects inside are still the same references. Callers could theoretically mutate entry objects (e.g., `entries[0].description = 'oops'`) and corrupt the history. Since the only consumer is `HistoryContext.tsx` which passes entries into a read-only context value, the risk is negligible in practice.

**L2: Coalescing inverse patch order is `[...inversePatches, ...prev.inversePatches]`.**

In `historyManager.ts` line 82, when coalescing, inverse patches are prepended: `[...inversePatches, ...prev.inversePatches]`. This is correct -- to undo patches A then B, you apply inverse-B then inverse-A, so the concatenation must be `[inverseB, inverseA]`. The code is correct but could benefit from a brief inline comment explaining why the order is reversed compared to forward patches (line 81: `[...prev.patches, ...patches]`). The existing tests validate this behavior.

**L3: The `lastNotifiedPatchesRef` dedup guard compares by reference identity.**

The StrictMode double-invocation guard at lines 87-88 (`patches !== lastNotifiedPatchesRef.current`) relies on `produceWithPatches` returning the same `patches` array reference on the second invocation. This works because React StrictMode re-runs the same updater function with the same captured closure variables, so `patches` is indeed the same reference. The guard is correct but the reasoning is subtle -- the existing code comment on lines 82-86 explains this well.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | PASS | `eslint src/ --max-warnings=0` clean |
| Tests | PASS | 1,193 tests across 81 files, all passing |
| Build | PASS | Production build in 2.11s, main bundle 207KB |

## What's Good

The architecture of this implementation is excellent. The decision to separate the history manager as a pure module (`createHistoryManager`) from the React integration layer (`HistoryContext`) makes the core logic trivially testable -- 31 unit tests exercise the history manager in isolation without any React rendering. The factory function pattern is consistent with the existing `sectionsDataLayer.ts` approach.

The `produceWithPatches` integration is clean and minimal. Rather than replacing the existing `produce`-based functions, the implementation adds parallel `WithPatches` variants that share the same recipe functions. This means the existing non-patch code paths remain available for any consumer that doesn't need patches (like reconciliation), while the EditorStateProvider uses the patched variants for all user-initiated mutations.

The compound field refactor is remarkably consistent across all 13 converted fields. Every compound field follows the same pattern: a `toXxxData(value)` normalizer that handles both object and null/undefined input, an `internalChange` ref guard to prevent feedback loops between local state and the external value prop, and a direct `onChange(nextObject)` call. This uniformity makes the codebase easy to navigate.

The `isUndoRedoRef` guard mechanism is well-reasoned. The code comment at lines 162-168 in `EditorStateContext.tsx` clearly explains why the synchronous guard is safe: `_applyPatchesInternal` only calls `applyPatches` (a pure transform) and never triggers the WithPatches mutation functions, so the guard checks in mutation updaters are unreachable during undo/redo. Defence-in-depth with a clear explanation.

The mutation notification pattern, where `onMutationRef` is called inside state updaters rather than after `setState`, correctly handles React's deferred execution path. The deviation in ur-5-1 (moving notifications inside updaters) demonstrates healthy learning -- the initial approach of capturing patches outside the updater failed under React's automatic batching.

The coalescing implementation correctly excludes section-level operations (add, remove, move, duplicate) via the `section:` prefix check, ensuring these always produce discrete undo steps. The namespace separation between `field:` and `section:` coalescing keys is clean.

The watermark API (`getDirtySectionsSince`) is a thoughtful forward-looking design for the live preview spec. It scans only the entries between watermark+1 and the current pointer, correctly handling undo state where the pointer has moved backward.

Test coverage is thorough. The integration test file covers 10 distinct scenarios: text coalescing, path-change breaks, selection field discrete steps, compound sub-field independence, section operations round-trip (all 4 ops), branch discard, UUID preservation on undo, setSections history clear, ring buffer eviction, and goToEntry navigation. The HistoryContext tests add provider-level integration coverage. The keyboard shortcut tests cover Mac/Windows detection, contentEditable exclusion, and TinyMCE iframe exclusion.

The Phase 2.5 addition (null normalization and relational field conversion) shows good use of the Praxis deviation tracking system -- the Phase 2 review surfaced issues that were addressed by creating new tasks rather than patching existing ones.

The PHP changes are minimal and correct: `wce_resolve_attachment_id()` extracts the numeric ID from compound image objects for backward compatibility with `wp_get_attachment_image()`, and the Blade template removes the now-unnecessary `json_decode` call.

## Recommendations

The M1 finding (patch.value undefined for remove ops) should be addressed if showWhen conditions ever depend on values that are directly affected by section-level operations. Currently the risk is low because showWhen operates on field-level paths while section operations produce section-level patches. A defensive fix would be to read the post-undo value from the new state instead of from the patch. This could be deferred to the live preview spec where subscription accuracy becomes more critical.

The M2 finding (generic compound field descriptions) is a deliberate trade-off of the architecture. Compound fields that manage their own state and fire a single onChange with the full object will always produce a single coalescing key and description. To get sub-field-level descriptions, the compound fields would need to call `updateField` with sub-paths instead, which would require changes to how compound fields interact with the data layer. This is a good candidate for a future enhancement but not a blocker.

The M3 finding (stale relative times) is cosmetic. If desired, a simple `setInterval` inside the Popover's open state could refresh times every 30 seconds.

## Recommendation: APPROVE

The implementation is architecturally sound, thoroughly tested, and faithful to the spec's requirements. The data model refactor was executed consistently across all 13 compound fields with no special-casing at the infrastructure level. The patch infrastructure correctly handles React's batching behavior, StrictMode double-invocation, and the undo/redo guard pattern. The UI is clean and functional. The three medium findings are all low-risk and can be addressed opportunistically in future work. The 3 deviations across 23 tasks are well within the expected 2-4 per 10 tasks range and were all handled appropriately (TypeScript type constraint, storage format JSDoc update, and React batching pattern discovery).

Final stats: 23/23 tasks passed, 24 sessions, 3 deviations, 1193 JS tests + 80+ PHP tests, 119 files changed (+7,023/-1,002 lines).
