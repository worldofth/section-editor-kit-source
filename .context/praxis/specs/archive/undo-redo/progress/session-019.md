## Session 19 - 2026-03-06T23:55:00Z

### Task: ur-6-1 - Add undo/redo toolbar buttons
**Status**: passed
**Complexity**: 30min

### What was done

Added undo and redo icon buttons to the `EditorToolbar` component, marking the first visible UI surface for the history system built in Phases 3-5. The toolbar layout was changed from `justify-end` to `justify-between` so the undo/redo buttons sit on the left while the existing source-view toggle remains on the right. Each button uses `variant="ghost"` and `size="icon-sm"` for a minimal appearance, with `disabled` state driven by `canUndo` and `canRedo` from the `useHistory` hook. The `RotateCcw` and `RotateCw` lucide icons were added to `src/lib/iconRegistry.ts` to make them available for YAML config references as well.

Six new tests were added in `src/components/EditorToolbar.test.tsx` covering button rendering, disabled states when history is empty, enabled states when history is available, and click handlers invoking `undo()` and `redo()`. The test file mocks `HistoryContext` to control the `canUndo`/`canRedo` signals and verify handler calls.

### Files changed

- `src/components/EditorToolbar.tsx` -- imported `useHistory` hook, added two `Button` components with aria labels, restructured layout to `justify-between` with a left button group
- `src/lib/iconRegistry.ts` -- added `RotateCcw` and `RotateCw` imports and registry entries (`rotate-ccw`, `rotate-cw`)
- `src/components/EditorToolbar.test.tsx` -- added `vi.mock` for `HistoryContext`, 6 new test cases for undo/redo button behavior

### Decisions Made

- Used `variant="ghost"` rather than `variant="outline"` to keep the undo/redo buttons visually lightweight and distinct from the source-view toggle. Toolbar buttons that represent frequent micro-actions benefit from lower visual weight.
- Registered the icons in `iconRegistry.ts` even though toolbar buttons import them directly. This keeps the registry exhaustive so YAML configs can reference the same icons if needed.

### Validations

- Type-check: PASS
- Tests (focused, EditorToolbar): PASS (12 tests)
- Tests (full suite): PASS (1154 tests across 78 files, +6 new)

### Learnings

- The `useHistory` hook exposes a clean four-property surface (`undo`, `redo`, `canUndo`, `canRedo`) that makes toolbar integration straightforward. The hook handles all the complexity of patch application internally.

### Next action

- Proceed to ur-6-2 to add keyboard shortcuts (Ctrl+Z / Ctrl+Shift+Z) for undo/redo.
