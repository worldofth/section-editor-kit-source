## Session 22 - 2026-03-06T15:40:00Z

### Task: ur-7-1 - Cross-field undo/redo integration tests
**Status**: passed
**Complexity**: 1hr

### What was done

Created a comprehensive integration test suite at `src/integration/UndoRedo.integration.test.tsx` containing 12 tests across 7 scenario groups. The tests exercise the full undo/redo stack end-to-end by composing the real `ConfigProvider`, `EditorStateProvider`, and `HistoryProvider` together and driving mutations through the actual `useEditorState` and `useHistory` hooks.

The test scenarios cover the critical behavioral contracts of the history system. Text coalescing verifies that rapid character-by-character typing within the 500ms window produces a single undo step, while coalescing break on path change confirms that switching between fields A and B creates two separate steps even if the timing is close. Select field tests validate that discrete option changes with sufficient time gaps each produce their own history entries. Compound field sub-field independence tests confirm that changing different sub-paths of a link field (label vs URL) produces separate steps because the coalescing keys include the sub-path. Section operation tests verify the full add/remove/duplicate/move lifecycle with undo/redo round-tripping, plus a dedicated assertion that section operations never coalesce with each other. Branch discard confirms that performing a new edit after an undo discards the forward history. Finally, ring buffer limit tests push more entries than `maxEntries` and verify that the oldest are evicted.

The test file introduces a `src/integration/` directory, establishing a pattern for cross-cutting integration tests that span multiple contexts and hooks.

### Decisions Made

- Used `renderHook` from `@testing-library/react` with a composite wrapper rather than rendering UI components directly. This keeps the tests focused on state management behavior without coupling to specific field component rendering details.
- Imported the real `historyLimit` constant from `HistoryContext` for the ring buffer test rather than hardcoding a magic number, ensuring the test stays in sync if the limit changes.
- Used `vi.advanceTimersByTime(501)` to cross the coalescing threshold in tests that need separate history entries, matching the 500ms `COALESCE_WINDOW` constant.

### Validations

- Type-check: PASS
- Tests (focused): PASS (12/12)
- Tests (full suite): PASS (1188 tests across 81 files)

### Learnings

- The integration test pattern of composing all three providers (Config, EditorState, History) in a wrapper and driving mutations through hooks is a clean approach that could be reused for future cross-cutting tests like live preview dirty-tracking.
- The `src/integration/` directory establishes a home for tests that don't belong to any single module but validate the interactions between modules.

### Next action

- ur-7-2 (dev harness validation and browser testing) and ur-7-3 (edge case handling and final polish) remain in Phase 7. ur-7-2 depends on ur-7-1 and is now unblocked.
