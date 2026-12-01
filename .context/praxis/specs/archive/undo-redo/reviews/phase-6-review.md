# Code Review: undo-redo - Phase 6: UI and Keyboard Shortcuts

## Summary

Phase 6 adds the visible UI surface for the undo/redo system built in Phases 1-5. Three tasks were completed: toolbar undo/redo buttons (ur-6-1), keyboard shortcuts via a dedicated hook (ur-6-2), and a browsable history dropdown panel with a new `goToEntry` API (ur-6-3). The changes are clean, well-tested, and architecturally consistent with the existing codebase. The phase introduces 761 lines across 19 files (most of which are tests and progress metadata), adding 22 new tests that bring the total to 1176.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/EditorToolbar.tsx` | +25/-2 Undo/redo buttons, HistoryPanel import | PASS |
| `src/components/EditorToolbar.test.tsx` | +77/-1 Six new tests for button states/clicks | PASS |
| `src/components/HistoryPanel.tsx` | +65 new file, history dropdown with popover | PASS |
| `src/components/HistoryPanel.test.tsx` | +167 new file, seven tests for panel behavior | PASS |
| `src/hooks/useUndoRedoShortcuts.ts` | +34 new file, keyboard shortcut hook | PASS |
| `src/hooks/useUndoRedoShortcuts.test.ts` | +111 new file, nine tests for shortcuts | PASS |
| `src/App.tsx` | +3/-1 Wire hook into AppContent | PASS |
| `src/contexts/HistoryContext.tsx` | +9/-1 Add goToEntry callback | PASS |
| `src/lib/historyManager.ts` | +21 goToEntry method | PASS |
| `src/lib/historyManager.test.ts` | +82 five new goToEntry tests | PASS |
| `src/lib/iconRegistry.ts` | +4 RotateCcw/RotateCw entries | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: `navigator.platform` is deprecated.** The `useUndoRedoShortcuts` hook uses `navigator.platform` to detect macOS for the Cmd vs Ctrl modifier distinction. This property is deprecated in the Web Platform and may return empty or misleading values in future browser versions. The modern alternative is `navigator.userAgentData?.platform`, though it has limited browser support (Chrome/Edge only as of 2025). A pragmatic approach is to check `navigator.userAgentData?.platform` first and fall back to `navigator.platform`. This is not urgent since `navigator.platform` still works in all current browsers and the WordPress admin targets a known browser matrix, but it should be tracked for future-proofing.

File: `/data/projects/wp-component-editor/src/hooks/useUndoRedoShortcuts.ts`, line 14.

**M2: HistoryPanel is not memoized.** The `HistoryPanel` component is a function component without `memo()`, and it calls `useHistory()` which returns a new context value on every `sections` change. Since HistoryPanel lives inside `EditorToolbar` which is wrapped in `memo()`, the toolbar itself won't re-render unnecessarily due to prop changes, but `useHistory()` inside both `EditorToolbar` and `HistoryPanel` subscribes them to context changes. Every keystroke that mutates state will re-render both components. In practice this is unlikely to cause performance issues because the components are lightweight and the popover content is only rendered when open, but wrapping `HistoryPanel` in `memo()` would not help here since it is the context subscription that drives re-renders, not props. So this is more of a design observation than a fix request: the current approach is acceptable, but if profiling shows unnecessary work during rapid typing, the `entries` and `pointer` could be split into a separate "read-heavy" context to reduce subscriber scope. No action needed now.

### Low

**L1: `formatRelativeTime` does not handle negative timestamps.** If `Date.now() - timestamp` produces a negative number (e.g., clock skew or an entry with a future timestamp), the function would display something like "-3s ago". While extremely unlikely in practice since timestamps are set via `Date.now()` in the same process, a `Math.max(0, seconds)` guard would make the function more robust.

File: `/data/projects/wp-component-editor/src/components/HistoryPanel.tsx`, line 8.

**L2: `[...entries].reverse()` creates a new array on every render.** The HistoryPanel copies and reverses the entries array on every render. For the typical history size (20 entries in dev, 100 in production), this is negligible. If the panel were always visible (rather than inside a popover), memoizing the reversed array with `useMemo` would be worthwhile, but given the popover-gated rendering this is fine as-is.

**L3: The `goToEntry` empty-patches edge case.** When `goToEntry` is called with a `targetIndex` that differs from `pointer` but all the intermediate entries have empty `patches`/`inversePatches` arrays, the method returns an empty `Patch[]` array (not `null`). The `HistoryContext` callback passes this to `_applyPatchesInternal`, which will call `applyPatches(current, [])` producing the same state reference, then iterate over zero patches for subscriptions. This is harmless but could be tightened by returning `null` when `aggregatePatches.length === 0`. In practice this edge case cannot arise because entries with empty patches would not be created by the push method, so this is purely theoretical.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean, no errors |
| Lint | PASS | Clean, no warnings |
| Tests | PASS | 1176/1176 passing across 80 files |
| Build | N/A | Not run (validation commands config does not include build for this phase) |

## What's Good

The keyboard shortcut hook is well-designed as a standalone, testable unit. Accepting `undo` and `redo` as arguments rather than calling `useHistory` internally keeps it decoupled from the context layer, which is a good separation of concerns and makes testing straightforward.

The `goToEntry` implementation in `historyManager.ts` aggregates patches in a single pass and applies them atomically, avoiding intermediate state renders. This is the correct approach for multi-step history jumps and shows careful thought about the user experience during large navigation.

The guard clauses in `useUndoRedoShortcuts` for contenteditable elements and TinyMCE iframes correctly prevent the global shortcut from conflicting with field-level undo behavior. The `_ifr` suffix check is the standard TinyMCE convention and avoids expensive DOM traversal.

Test coverage is thorough. The `goToEntry` method has 5 dedicated unit tests covering the no-op case, both out-of-bounds directions, backward navigation, forward navigation, and the -1 boundary. The HistoryPanel tests cover empty state, entry rendering, pointer highlighting, muted undone entries, click-to-navigate, and reverse ordering. The keyboard shortcut tests cover all three key combinations, unrelated key rejection, both skip paths, preventDefault behavior, and cleanup.

The `EditorToolbar` layout change from `justify-end` to `justify-between` with a left button group is a clean structural change that naturally accommodates the new buttons without disrupting the existing source-view toggle.

## Recommendations

The only item worth addressing before proceeding is M1 (deprecated `navigator.platform`). A minimal fix would be to replace the current detection with a pattern like:

```ts
const isMac = /Mac|iPod|iPhone|iPad/.test(
  (navigator as any).userAgentData?.platform ?? navigator.platform ?? ''
)
```

This is low-effort and future-proofs the hook. The L1-L3 items are all minor and can be addressed opportunistically during Phase 7 or later.

## Recommendation: APPROVE

The phase is well-executed with clean code, good test coverage, proper accessibility labels, and consistent patterns. The medium-severity items are non-blocking: M1 is a deprecation warning for a property that still works in all current browsers, and M2 is a design observation rather than a bug. The low-severity items are theoretical edge cases with no practical impact. The implementation correctly addresses the three UI modalities (buttons, keyboard, panel) specified in the plan and leaves a clean foundation for Phase 7 integration testing.
