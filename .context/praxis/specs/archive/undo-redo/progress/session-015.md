## Session 15 - 2026-03-06T22:00:00Z

### Task: ur-4-2 - Build history manager module
**Status**: passed
**Complexity**: 1hr30min

### What was done

Created `src/lib/historyManager.ts`, a pure history manager module that maintains a ring buffer of undo/redo entries with coalescing logic and a watermark API for dirty-section tracking. The module exports a `createHistoryManager` factory function consistent with the project's pure-module pattern established in `sectionsDataLayer.ts`. The public interface includes `push`, `undo`, `redo`, `canUndo`/`canRedo` getters, `getEntries`, `getPointer`, `getDirtySectionsSince`, and `clear`.

The coalescing implementation merges rapid same-key edits within a configurable time window (default 500ms). When coalescing, patches are concatenated in forward order while inverse patches are concatenated in reverse order so that a single undo of a coalesced entry correctly reverses all constituent edits. Section-level operations (any coalescing key starting with `"section:"`) are explicitly excluded from coalescing so that add, remove, move, and duplicate operations always produce discrete undo steps.

Branch discard truncates entries beyond the current pointer when a new push occurs after an undo, matching standard undo/redo semantics. Ring buffer eviction via `slice` keeps the entry count at or below `maxEntries` (default 100), always preserving the most recent entries. The `getDirtySectionsSince(watermark)` method scans entries from `watermark + 1` through the current pointer and returns the union of their `affectedSectionIndices`, providing the dirty-section API that the future live preview spec will consume.

Created `src/lib/historyManager.test.ts` with 31 test cases organized across 11 describe blocks. Tests use `vi.useFakeTimers` to deterministically control the coalescing window. Coverage spans: empty initial state, basic push and pointer advancement, undo returning inverse patches, redo returning forward patches, null returns at boundaries, canUndo/canRedo at all boundary conditions, coalescing of same-key rapid edits (including patch concatenation order verification), coalescing breaks on key change, window expiry, and section operations (add, remove, duplicate, move), ring buffer eviction at capacity, branch discard after undo, full undo/redo round-trips, clear, getDirtySectionsSince with various watermark positions including after undo, and default config verification.

### Decisions Made

The factory function pattern (`createHistoryManager`) was chosen over a class to match `sectionsDataLayer.ts` conventions and keep the module purely functional with closure-based state. This matters because the history manager will be composed into the data layer in a later task (ur-4-3), and having a consistent module pattern simplifies that integration.

Section operations are identified by a `"section:"` prefix on the coalescing key rather than a separate boolean flag or enum. This is a lightweight convention that keeps the push API simple while giving callers clear control over coalescing behavior. The calling code in later tasks just needs to use keys like `"section:add"` or `"section:move"` for structural operations.

Inverse patches are prepended (not appended) during coalescing so the combined inverse list undoes edits in the correct reverse chronological order. This ensures that undoing a coalesced entry of typing "h", "e", "l" applies the inverse of "l" first, then "e", then "h".

### Validations
- Type-check: PASS
- Tests: PASS (1134 tests across 77 files, 31 new in historyManager.test.ts)

### Learnings

The `getDirtySectionsSince` API naturally handles the case where undo has moved the pointer behind the entries array length. Since it iterates from `watermark + 1` to `pointer` (not to `entries.length`), undone entries are automatically excluded from the dirty set without any special-casing.

### Next action

Task ur-4-3 will integrate the history manager into the sections data layer, wiring `produceWithPatches` results into `push` calls and exposing undo/redo through the data layer's public API.
