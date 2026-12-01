# Code Review: sections-field - Phase 3: State Management

## Summary

Phase 3 migrated the state management layer from a flat `Section[]` root to a `ValuesRecord` (`Record<string, Field>`) root. This is the pivotal phase that connects the data layer inversion from Phase 2 to the React component tree. Three tasks were completed: sf-3-1 migrated `EditorStateContext` (touching 36+ files), sf-3-2 adapted the history/undo system for multi-field dirty tracking, and sf-3-3 updated `HiddenInput` and `DevApp` for serialization and developer tooling.

The change spans 44 files with 1067 insertions and 646 deletions. All mutation operations, context providers, hooks, entry points, and test files were updated to speak the values-record language natively, and the temporary `wrapS`/`unwrapS` bridge from Phase 2 was removed.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/contexts/EditorStateContext.tsx | Major: API from sections to values | PASS |
| src/contexts/HistoryContext.tsx | affectedPaths string[] API | PASS |
| src/contexts/ValidationContext.tsx | sections extraction from values | WARN |
| src/lib/historyManager.ts | affectedPaths + getDirtySectionsSince map | PASS |
| src/hooks/usePreview.ts | sections extraction + dirty flattening | FAIL |
| src/hooks/useChildrenFieldValue.ts | Path resolution from values record | PASS |
| src/components/HiddenInput.tsx | Full values record serialization + countSections export | WARN |
| src/components/ComponentList.tsx | RootComponentList with values extraction | WARN |
| src/components/PreviewPanel.tsx | sections extraction from values | PASS |
| src/components/SourceView.tsx | Simple: values instead of sections | PASS |
| src/App.tsx | initialValues prop | PASS |
| src/main.tsx | initialValues wrapping | PASS |
| src/dev/DevApp.tsx | Values record handling | PASS |
| 31 test files | Updated mocks and assertions | PASS |

## Issues by Severity

### Critical

None.

### High

**H1: Lint failures - `usePreview.ts` has React Compiler and exhaustive-deps errors**

`src/hooks/usePreview.ts` has two lint errors and one warning:

1. React Compiler error (`react-hooks/preserve-manual-memoization`): The `sendUpdate` callback's manually specified dependencies `[enabled, values, getDirtySectionsSince, previewRef]` don't match the compiler's inferred dependency `sections`. The `sections` variable derived in the render body is captured by the closure but not listed in `useCallback` deps.

2. Exhaustive-deps warning: `useCallback` at line 47 is missing `sections` in its dependency array.

These are real: `sections` is computed fresh each render from `values`, but the `sendUpdate` callback uses it at lines 76 and 91 (accessing `sections[index]` and `sections.map()`). While functionally equivalent to reconstructing from `values` (since both derive from the same source), the code does two separate things inside `sendUpdate`: it iterates `Object.entries(values)` to compute dirty offsets, and separately accesses the pre-computed `sections` array for the actual data. This split is the root cause of both the lint error and the redundancy.

The fix should unify the approach: either include `sections` in deps (simple) or refactor `sendUpdate` to derive section data from `values` directly rather than capturing the render-scope `sections` variable (cleaner).

**H2: `countSections` export from `HiddenInput.tsx` triggers `react-refresh/only-export-components`**

`src/components/HiddenInput.tsx` line 145 exports the `countSections` utility function alongside the `HiddenInput` component. The `react-refresh/only-export-components` lint rule prohibits this because it breaks Fast Refresh (the module becomes ineligible for hot replacement). `DevApp.tsx` imports `countSections` from this file.

The fix is to move `countSections` (and optionally `isSectionArray`) to a shared utility module, or to inline the counting logic in `DevApp`.

### Medium

**M1: Duplicated `isSectionArray` duck-typing pattern across 7 call sites**

The exact same guard expression appears verbatim in 7 locations:

- `src/hooks/usePreview.ts` (lines 35, 63)
- `src/components/ComponentList.tsx` (line 248)
- `src/components/PreviewPanel.tsx` (line 35)
- `src/contexts/ValidationContext.tsx` (line 66)
- `src/components/HiddenInput.tsx` (via `isSectionArray` helper, lines 118, 148)

`HiddenInput.tsx` already has a local `isSectionArray` function, but it isn't exported or shared. With 7 call sites, this has crossed the threshold where a shared utility is warranted per the project's "extract when 3+ concrete usages" guideline. If the heuristic ever needs adjustment (e.g., checking a type discriminator instead of `handle`), all 7 locations would need manual updates.

Note: Session 10 acknowledged this pattern as "worth tracking" and session 9 flagged the duck-typing in `usePreview` as "fragile." Both suggest extraction is overdue.

**M2: `ValidationContext.validateAll` generates paths without field handle prefix**

`validateSectionsRecursive` is called with `basePath: []` at line 74 of `ValidationContext.tsx`. This produces error paths like `[0, 'heading']`. However, `ComponentBody` constructs field paths as `['content', 0, 'heading']` (since `basePath` in `ComponentCard` is `[...parentPath, index]` where `parentPath` comes from `RootComponentList` as `['content']`).

This means `getErrorsForPath(['content', 0, 'heading'])` at runtime would look up key `'content.0.heading'` in the error map, but `validateAll` stored the error under key `'0.heading'`. The paths don't match, so validation errors from `validateAll` would never display in the UI.

This is partially masked because: (a) `validateSingleField` uses the same path the component passes, so on-blur validation works correctly; (b) the `validateAll` result is visible via `errorCount` in the toolbar but individual error display requires path matching. This will be a functional bug once the editor is exercised end-to-end.

This is likely a pre-existing issue that was revealed by the Phase 3 path changes. The validation tests (`ValidationContext.test.tsx`) use paths like `[0, 'heading']` directly rather than going through `ComponentBody`, so the mismatch isn't caught by current tests.

**M3: `RootComponentList` fieldHandle detection is too loose**

At `ComponentList.tsx` line 254, the `fieldHandle` is detected by finding the first key whose value is `Array.isArray(val)`. This matches any array, not just section arrays. If a top-level field stored a non-section array (e.g., a repeater field at root level), this would incorrectly select that key as the field handle and break the path routing.

The section-extraction loop at line 247 correctly uses the full duck-typing guard, but the `fieldHandle` detection at line 254 doesn't. These should be consistent.

### Low

**L1: `sendUpdate` in `usePreview.ts` iterates values twice**

Inside `sendUpdate`, the code iterates `Object.entries(values)` to build the dirty offset map (lines 62-72), then accesses the pre-computed `sections` array (lines 76, 91) that was assembled from a separate iteration of `Object.values(values)` in the render body. This double iteration is unnecessary and is the root cause of the lint issues in H1. A single pass through `Object.entries(values)` could both compute offsets and collect section data.

**L2: `countLostValuesInSections` recursive check is imprecise**

In `HiddenInput.tsx` line 133, the recursive descent into nested section values checks `Array.isArray(value)` without the `isSectionArray` guard. This could incorrectly recurse into non-section arrays (e.g., a repeater field storing an array of objects). The outer `countLostValues` correctly uses `isSectionArray`, but the recursive helper doesn't.

**L3: `computeSectionsDiff` compares by positional index, not by section ID**

`HiddenInput.tsx` lines 89-106: The section diffing logic compares sections at the same index and skips when handles differ. This means a reorder followed by a value change would show the value change on the wrong section in the diff output, or miss it entirely. Comparing by section `id` would be more accurate. This is dev-only logging, so the impact is cosmetic.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean, no errors |
| Lint | FAIL | 2 errors + 1 warning in usePreview.ts, 1 error in HiddenInput.tsx |
| Tests | PASS | 86 files, 1344 tests passing |
| Build | PASS | Production build succeeds (tsc + vite) |

## What's Good

The `EditorStateContext` migration (sf-3-1) is impressively thorough for a change touching 36+ files. The new API is clean: `values`, `setValues`, and `initialValues` are the natural names for a record-based root, and the mutation operations correctly construct `affectedPaths` strings from `path[0]` for history tracking.

The serialized path string pattern in `historyManager.ts` (sf-3-2) is a pragmatic choice. Using `"content.0"` strings instead of structured path objects enables trivial deduplication via `Set` and keeps the history system's internal representation simple. The deviation was well-reasoned and properly documented.

The `lastNotifiedPatchesRef` dedup guard for StrictMode is well-designed. The comment at lines 83-89 of `EditorStateContext.tsx` thoroughly explains why the impure side-effect inside state updaters is necessary and how the dedup guard handles double invocation.

Test coverage is comprehensive. 1344 tests pass, including the new multi-field dirty tracking tests and `countSections` edge cases added in sf-3-3. The `valuesOf` test helper provides a clean bridge for existing tests.

The removal of the `wrapS`/`unwrapS` bridge in the same task as the consumer migration (sf-3-1) follows the project's "refactors replace" lesson cleanly. No dead code was left behind.

## Recommendations

1. Fix lint errors (H1, H2) before proceeding. H1 requires either adding `sections` to the dep array or refactoring `sendUpdate` to derive from `values` in a single pass. H2 requires extracting `countSections` to a shared module.

2. Extract a shared `isSectionArray` utility (M1) since 7 call sites exceed the 3-usage threshold. Place it alongside the data layer utilities or in a dedicated type guard module.

3. Fix the `ValidationContext` path prefix (M2) by passing the field handle as `basePath` when calling `validateSectionsRecursive`. This needs careful handling for multi-field values records but should iterate like the other extraction points, calling `validateSectionsRecursive(sections, config.sections, [fieldHandle])` per field.

4. Tighten the `fieldHandle` detection in `RootComponentList` (M3) to use the full duck-typing guard consistent with the section extraction.

5. The low-severity items (L1-L3) are quality improvements that can be addressed alongside the above or deferred to a cleanup pass.

## Recommendation: REQUEST_CHANGES

The lint failures (H1, H2) are blocking since the project enforces lint as a validation gate. M2 (validation path mismatch) is a functional bug that will surface when validation errors from `validateAll` fail to display in the UI. These three issues should be addressed before Phase 4 begins.
