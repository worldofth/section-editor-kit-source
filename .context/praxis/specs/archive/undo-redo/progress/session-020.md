## Session 20 - 2026-03-07T00:15:00Z

### Task: ur-6-2 - Implement keyboard shortcuts (Ctrl+Z, Ctrl+Shift+Z)
**Status**: passed
**Complexity**: 30min

### What was done

A new `useUndoRedoShortcuts` hook was created at `src/hooks/useUndoRedoShortcuts.ts` that registers a document-level `keydown` listener for undo and redo keyboard shortcuts. The hook accepts `undo` and `redo` callbacks and wires them to the standard key combinations: Ctrl+Z for undo, Ctrl+Shift+Z for redo, and Ctrl+Y for redo on Windows/Linux. On macOS the hook uses `metaKey` (Cmd) instead of `ctrlKey`, detected via `navigator.platform`. The handler includes two guard clauses that skip execution when the active element is a contenteditable element (checked via `isContentEditable`) or a TinyMCE iframe (identified by the `_ifr` ID suffix convention), ensuring that the editor's own undo stack is not bypassed when focus is inside a WYSIWYG field.

The hook was mounted in `AppContent` in `src/App.tsx` by importing `useHistory` from `HistoryContext` to obtain the `undo` and `redo` functions, then calling `useUndoRedoShortcuts(undo, redo)`. This placement ensures the shortcuts are active whenever the editor is rendered and the HistoryProvider is in scope.

Nine tests were added at `src/hooks/useUndoRedoShortcuts.test.ts` covering all shortcut variants (Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y), the contenteditable and TinyMCE iframe skip paths, unrelated key rejection, preventDefault behavior, and listener cleanup on unmount.

### Decisions Made

The hook was designed as a standalone custom hook rather than being embedded in a component, keeping the keyboard shortcut logic isolated and testable. The `undo` and `redo` callbacks are passed as arguments rather than having the hook call `useHistory` internally, which keeps the hook decoupled from the context layer and makes it easier to test with mocks.

The TinyMCE iframe detection uses the `_ifr` suffix convention on the iframe ID rather than traversing the DOM for TinyMCE markers, because this is the pattern TinyMCE itself uses and it avoids an expensive DOM traversal on every keypress.

### Validations

- Type-check: PASS (passed on retry after adding explicit `() => void` type annotation to `vi.fn()` calls)
- Tests (focused): PASS (9 tests in `useUndoRedoShortcuts.test.ts`)
- Tests (full suite): PASS (1163 tests across 79 files)

### Issues encountered and fixed

The first attempt failed type-check because `vi.fn()` without a type parameter defaults to `(...args: any) => any`, which does not satisfy the `() => void` signature expected by the hook. Adding `vi.fn<() => void>()` resolved the type error.

The contenteditable test also needed a workaround for a jsdom limitation: `contentEditable = 'true'` does not cause `isContentEditable` to return `true` in jsdom. The fix was to use `Object.defineProperty` to manually set `isContentEditable` on the test element, and to stub `document.activeElement` via `vi.spyOn` since jsdom does not reliably move focus via `.focus()`.

### Learnings

The jsdom environment does not implement the `isContentEditable` computed property, which is a derived boolean based on `contentEditable` in real browsers. Tests that check focus-related behavior in jsdom need explicit stubs for both `activeElement` and any computed DOM properties. This pattern (`Object.defineProperty` + `vi.spyOn(document, 'activeElement', 'get')`) will be useful for any future tests involving focus-aware hooks.

### Next action

Proceed to the next Phase 6 task, which should be the undo/redo toolbar buttons or the history panel UI.
