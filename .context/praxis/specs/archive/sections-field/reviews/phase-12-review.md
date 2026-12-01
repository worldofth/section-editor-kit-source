# Code Review: sections-field - Phase 12: Live Preview Nested Path Fix

## Summary

Phase 12 fixes a class of bugs where the live preview system silently failed for configurations with sections nested inside compound values (tabs-at-root). The root cause was that three subsystems -- dirty tracking (`affectedPaths`), section discovery (`usePreview` send logic), and full-reload trigger detection (`refreshFieldHandles`) -- all assumed sections live at the top level of the values record. When sections are nested inside tabs (e.g. `page_tabs > content_tab > content`), these flat iterations missed them entirely, producing empty fragment updates, missing full-reload triggers, and a stuck loading pulse.

The fix introduces a recursive walker (`walkSectionArrays`) for section discovery, a path-heuristic helper (`buildAffectedPath`) for dirty tracking, and a recursive config tree walk (`collectRefreshHandles`) for trigger detection. A loading pulse regression was fixed by stabilizing the debounce effect's `sendUpdate` dependency via a ref, adding a rendering safety timeout, and guarding status transitions. The final browser test uncovered an ES module caching bug where `document.write()` does not re-execute previously-loaded module scripts, which was fixed with cache-busted script injection and idempotent `initPreview()` re-initialization.

Six tasks total: sf-12-1 through sf-12-6. All passed with 1441 tests across 88 test files. Two deviations were recorded (sf-12-3 on dirty map key format, sf-12-6 on the ES module caching bug discovered during browser testing).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/contexts/EditorStateContext.tsx` | +44/-10 - `buildAffectedPath` helper, nested array nav in `addSection` | PASS |
| `src/contexts/EditorStateContext.test.tsx` | +336 - 12 new `affectedPaths` tests (root + nested) | PASS |
| `src/hooks/usePreview.ts` | +147/-32 - `collectRefreshHandles`, `sendUpdateRef`, rendering timeout, `statusRef` guard | PASS |
| `src/hooks/usePreview.test.ts` | +357 - nested compound/tabs, rendering timeout, status lifecycle, nested refresh fields | PASS |
| `src/lib/valuesRecord.ts` | +52/-16 - `walkSectionArrays`, `isPlainObject`, rewritten `countSections`/`extractSections` | PASS |
| `src/lib/valuesRecord.test.ts` | +222 (new file) - `isSectionArray`, `countSections`, `extractSections`, `walkSectionArrays` | PASS |
| `src/lib/historyManager.test.ts` | +30 - nested-path affected paths parsing | PASS |
| `src/components/PreviewPanel.tsx` | +40/-22 - values record body, abort guard, cache-busted module script injection | PASS |
| `src/components/PreviewPanel.test.tsx` | +5/-8 - updated fetch body assertion | PASS |
| `src/components/HiddenInput.test.tsx` | +18 - nested compound/tabs `countSections` test | PASS |
| `src/preview/preview.ts` | +22/-1 - idempotent `initPreview()` with `window.__wcePreviewCleanup` | PASS |
| `src/preview/preview.test.ts` | +36 - idempotent re-initialization test | PASS |
| `PreviewController.php` | +3/-5 - strict `values` key requirement, remove `sections` fallback | PASS |
| `PreviewControllerTest.php` | +3/-3 - updated test name and assertions | PASS |

Total: +1565/-100 across 14 source/test files (excluding progress/task tracking files).

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: `HiddenInput.tsx` flat iteration in `countLostValues` and `computeDiff` will miss nested sections**

The `countLostValues` function at line 111-118 of `src/components/HiddenInput.tsx` iterates only over `Object.values(values)` at the top level. When sections are nested inside compound/tabs values (the exact scenario Phase 12 fixes), this function won't find them. The same issue affects `computeDiff` (lines 21-57), which only compares top-level keys and detects section arrays via `isSectionArray(prevVal)` on direct values.

These functions serve a diagnostic role (console logging of changes, counting sections with lost data), so the impact is limited to incomplete dev-time information rather than data loss. But the pattern is inconsistent with the rest of Phase 12's recursive approach. `countLostValues` could delegate to `walkSectionArrays` similarly to how `countSections` was rewritten. `computeDiff` is more complex since it needs key-level comparison, but a recursive version would be more thorough.

**M2: `walkSectionArrays` has no cycle detection for self-referential objects**

The recursive walker in `valuesRecord.ts` line 25-39 recurses into any `isPlainObject` value. While the data model should never produce self-referential structures (values come from YAML config and user input), there is no guard against infinite recursion if a corrupted or malicious values record contains circular references. In practice this is extremely unlikely given the data's provenance, but a `depth` parameter or a `WeakSet` visited guard would be a defensive addition.

**M3: Two unused eslint-disable directives in `usePreview.ts`**

The lint run reports two warnings at lines 203 and 216 of `src/hooks/usePreview.ts`. The `react-hooks/set-state-in-effect` and `react-hooks/exhaustive-deps` suppression comments reference rules that are no longer triggering, likely because the code was restructured during the fix. These should be removed.

### Low

**L1: `buildAffectedPath` heuristic assumes sections are the only field type using numeric array indices**

The heuristic "first string followed by a number" works because section arrays are the only array-indexed data type at the values level, and compound fields use string keys. If a future field type introduces numeric-indexed arrays at the values level (e.g., a repeater field stored as a direct array rather than inside sections), this heuristic would incorrectly identify it as a section path. The JSDoc comment and the accompanying tests make the assumption explicit, which is good, but it's worth calling out as a coupling to the current data model.

**L2: The `reloadCounter > 0` guard in `PreviewPanel.tsx` is overly specific**

Line 110 of `PreviewPanel.tsx` only cache-busts module scripts when `reloadCounter > 0`. This means the initial load (counter = 0) doesn't cache-bust, which is correct. However, the guard is tied to `reloadCounter` rather than a semantic concept like "is this a reload?". If the reload mechanism changes (e.g., using a boolean flag), this guard would need updating. The current approach works correctly and the coupling is minimal.

**L3: `addSection` double-derives the handle via `buildAffectedPath` then `split('.')`**

In `EditorStateContext.tsx` lines 120-131, the `addSection` callback calls `buildAffectedPath([...path, 0])` to get the section field handle, then immediately strips the index via `sectionFieldHandle.split('.')[0]`. This is correct but slightly roundabout; calling `buildAffectedPath` with a synthetic `0` index just to strip it off again suggests the function isn't quite the right abstraction here. A dedicated "find section field handle" helper would be cleaner, though the current approach works correctly.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | WARN | 0 errors, 2 warnings (unused eslint-disable directives in usePreview.ts) |
| Tests | PASS | 1441 tests, 88 files, all passing |
| Build | PASS | Premium build in 2.23s, 20 output chunks |

## What's Good

The `walkSectionArrays` visitor pattern is well-designed. Centralizing the recursive traversal into one exported function ensures that `countSections`, `extractSections`, and the `usePreview` send logic all use identical traversal logic. This eliminates the class of bug where one call site is updated for nesting but another is missed.

The `buildAffectedPath` implementation is clean and well-documented with three concrete examples in the JSDoc. The heuristic of "first string followed by a number" is simple, correct for the current data model, and easy to reason about.

The rendering timeout and `statusRef` guard in `usePreview` are defensive-in-depth solutions that handle real edge cases (stuck iframe, rapid edits during rendering). The 10-second timeout is a reasonable default, and clearing it on successful status transitions prevents false resets.

The ES module caching fix is thorough. Rather than just cache-busting script URLs, the implementation also makes `initPreview()` idempotent via `window.__wcePreviewCleanup`, ensuring that even if a module is somehow re-executed without the cache-bust, double-initialization is handled gracefully. Both defensive layers are tested independently.

Test coverage is excellent across the phase. The `affectedPaths` tests cover all five mutation types (updateField, addSection, removeSection, duplicateSection, moveSection) for both root-level and nested tab paths. The `usePreview` tests cover nested compound/tabs section discovery, rendering timeout behavior, status lifecycle after full reload (including the critical "fragment update after reload" regression scenario), and nested triggersPreviewRefresh fields. The new `valuesRecord.test.ts` file provides unit-level coverage for the walker that was previously only tested indirectly.

The deviations in sf-12-3 and sf-12-6 are well-documented. The sf-12-3 deviation (dirty map key format) correctly identified that the task brief's assumption about leaf-handle keys was wrong, and the implementation adapted to match the actual `buildAffectedPath` behavior. The sf-12-6 deviation (ES module caching bug) turned a "pure browser test" task into a "browser test + production fix" task, which was the right call since leaving the bug unfixed would have meant the preview system was broken after any full reload.

## Recommendations

Remove the two unused eslint-disable directives in `usePreview.ts` (M3) before merging. This is a one-line cleanup that eliminates the lint warnings.

Consider addressing the `HiddenInput.tsx` flat iteration issue (M1) as a follow-up task. The `countLostValues` function should use `walkSectionArrays` for consistency. The `computeDiff` function is less critical since it's diagnostic logging, but aligning it with the recursive pattern would prevent confusion when debugging nested section changes.

The `walkSectionArrays` cycle detection (M2) is low-priority since the data model doesn't produce circular structures, but adding a `depth` limit (e.g., max 10 levels) would be a cheap safety net against unexpected data shapes. This could be a future hardening task.

## Recommendation: APPROVE

The Phase 12 changes are sound, well-tested, and address a genuine class of bugs affecting live preview with nested tab configurations. The architecture decisions (centralized walker, path heuristic, idempotent initialization) are clean and maintainable. The lint warnings (M3) are trivial and the `HiddenInput` inconsistency (M1) is a non-blocking follow-up. No critical or high-severity issues were found.
