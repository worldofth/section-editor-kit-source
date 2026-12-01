## Session 17 - 2026-03-06T23:30:00Z DEVIATION SESSION

### Task: ur-5-1 - Implement undo/redo via applyPatches with branch discard
**Status**: passed
**Complexity**: 1hr -> actual: 1hr

### What was done

Created `src/contexts/HistoryContext.test.tsx` with 11 integration tests across 8 scenarios that exercise the full undo/redo flow end-to-end through the React component tree. The tests render a `HistoryProvider` nested inside `EditorStateProvider` and interact with the real mutation functions (`updateField`, `addSection`, `removeSection`) to verify that the history manager correctly records patches and that undo/redo apply them back through `_applyPatchesInternal`. Specific scenarios covered: basic undo reverting a field update, basic redo restoring post-mutation state, multi-step undo/redo across three sequential updates, branch discard (undo then push clears the redo branch), boundary conditions for undo and redo when the pointer is at its limit, section add/remove undo/redo, the `isUndoRedoRef` guard ensuring undo/redo operations do not themselves create new history entries, and `setSections` clearing the entire history stack.

While writing these tests, the coding agent discovered a significant production bug caused by React 19's automatic batching. All five mutation operations in `EditorStateContext.tsx` (`addSection`, `removeSection`, `duplicateSection`, `moveSection`, `updateField`) used a "captured patches" pattern where closure variables were set inside a `setSectionsInternal` functional updater, then read after the `setSectionsInternal` call to forward patches to the mutation callback. This pattern assumed the updater runs synchronously, which holds when there are no other pending state updates, but fails silently under React 19 automatic batching when multiple state updates are queued. In that case, React defers the updater execution, and the `onMutationRef.current?.()` call runs before the updater has populated the closure variables, finding them still `undefined` and skipping the history notification entirely.

The fix moved the `onMutationRef.current?.()` call inside each state updater function, where the patches are guaranteed to be available as local variables regardless of when React schedules the updater. This eliminated the captured-patches closure variables entirely, reducing `EditorStateContext.tsx` by 64 lines (net -64 after adding the inline calls).

In `HistoryContext.tsx`, the `version` state and `bump()` mechanism were removed. These existed to force re-renders when the history manager mutated, but they created a redundant render cycle. Since every mutation, undo, redo, or `setSections` call produces a new `sections` array from `EditorStateContext`, the `HistoryProvider` already re-renders via context propagation. The `useMemo` dependency was changed from `version` to `sections`, and the `useState` import was dropped.

### Deviations from Plan

**Expected approach:**
The task title says "Implement undo/redo via applyPatches with branch discard," implying wiring the undo/redo flow. In practice, this wiring was already completed in ur-4-3 when `HistoryProvider` was created with `undo`, `redo`, and `_applyPatchesInternal`. The task description in the `.md` file focused on integration tests as the primary deliverable.

**Reality required:**
Writing integration tests revealed a latent React 19 batching bug in all five mutation operations. The tests could not pass without fixing this bug, turning a pure testing task into a testing-plus-bug-fix task with substantive changes to two production files.

**Why the deviation:**
The captured-patches pattern worked in isolation (unit tests that call mutations one at a time) but failed under integration conditions where React batching is active. This is exactly the kind of bug that integration tests are designed to catch, so the deviation was a natural consequence of the task's own purpose.

**What assumption was wrong:**
The ur-4-1 and ur-4-3 tasks assumed that `setSectionsInternal`'s functional updater executes synchronously in all cases. This is true when there are no other pending updates, but React 19's automatic batching can defer updater execution when state updates overlap.

**What this teaches us:**
React 19 automatic batching means you cannot rely on functional updater side effects being visible outside the updater synchronously. Any pattern that captures values from inside a state updater via closure variables and reads them outside the setter is fragile. The safe pattern is to perform all side effects that depend on the updater's computed values inside the updater itself.

**Impact on remaining tasks:**
No tasks need modification. The fix is self-contained and strengthens the foundation for ur-5-2 (coalescing) and Phase 6 (UI). The removal of the `version` state in `HistoryContext` simplifies the component and reduces one source of unnecessary re-renders.

### Disposition Shifts

**Reinforced patterns:**
Integration tests are worth their weight. The React 19 batching bug would not have been caught by unit tests of individual mutation functions, because in isolation the updater runs synchronously. Only testing through the full provider tree with real React rendering exposed the issue.

**Challenged patterns:**
The captured-patches closure pattern, while a common React idiom for extracting data from state updaters, is not safe under React 19 automatic batching. This challenges the assumption that functional updaters always execute before the next line of code after `setState`.

**New patterns emerged:**
Performing mutation side effects inside the state updater itself is the robust approach. Since `onMutationRef` is a ref (not state), calling it inside the updater does not trigger additional renders and avoids the batching timing issue entirely.

### Validations
- Type-check: PASS
- Tests: PASS (1145 tests across 78 files, 11 new in HistoryContext.test.tsx)

### Learnings
- Pattern discovered: side effects that depend on computed values from a React state updater should be performed inside the updater, not after the `setState` call, to avoid React 19 batching timing issues.
- Gotcha found: React 19's automatic batching can defer functional updater execution, making closure-variable capture unreliable when the updater is not the only pending state update.
- Integration point: removing the `version` state from `HistoryContext` means the component now derives its re-render timing entirely from the `sections` context value, creating a cleaner data flow with a single source of truth for render scheduling.

### Post-review correction

The Phase 5 review identified that placing `onMutationRef` calls inside state updaters is an impure side-effect that React StrictMode double-invokes in development, which would cause duplicate history entries. The inside-updater approach is still necessary for correctness (the captured-patches pattern fails when React defers the updater under Path B), so a `lastNotifiedPatchesRef` dedup guard was added: it compares the patches array reference to skip StrictMode's duplicate second invocation. The original session incorrectly referenced "React 18" — the project uses React 19.2.4; batching behaviour is identical. The version-state removal in HistoryContext (using sections-driven re-renders) was retained as a genuine improvement.

### Next action
- Proceed to ur-5-2 (coalescing rapid edits) which builds on the now-tested and corrected undo/redo foundation.

---
