## Session 18 - 2026-03-06T23:50:00Z

### Task: ur-5-2 - Add configurable history limits and watermark API
**Status**: passed
**Complexity**: 30min

### What was done

The history manager is now configurable at module scope via two Vite environment variables. `VITE_HISTORY_LIMIT` controls the ring buffer's maximum entry count, falling back to 20 in DEV mode and 100 in production. `VITE_COALESCE_WINDOW_MS` controls the coalescing debounce interval, defaulting to 500ms. Both are parsed as integers at module scope in `src/contexts/HistoryContext.tsx` and passed through to `createHistoryManager({ maxEntries: historyLimit, coalesceWindowMs })` in the `HistoryProvider` component's initial ref.

Three new integration tests in `src/contexts/HistoryContext.test.tsx` exercise the watermark API and history limits through the full React context layer. The `getDirtySectionsSince` test creates a three-entry history spanning two sections, then asserts correct dirty sets at each watermark position including the edge cases of watermark -1 (all entries) and watermark at pointer (empty set). The undo-aware watermark test verifies that after undoing, only entries up to the current pointer contribute to the dirty set, which is the behavior the live preview spec will depend on. The history limit test pushes 25 entries and confirms the ring buffer evicts down to 20 (the DEV default), with the pointer correctly repositioned at the end.

### Decisions Made

Reading env vars at module scope rather than inside the component keeps the history manager configuration stable across re-renders. Since `managerRef` is initialized once via `useRef`, the config values are captured at module load time and never change. This is the right trade-off because the history limit and coalesce window are deployment-time settings, not runtime-dynamic values.

The DEV/prod split for the history limit (20 vs 100) keeps the ring buffer small enough in development to easily observe eviction behavior while providing a generous default for production use.

### Validations
- Type-check: PASS
- Tests: PASS (1148 tests across 78 files, 3 new)

### Learnings

The watermark API's interaction with undo is clean: `getDirtySectionsSince` respects the current pointer position naturally because it only scans entries up to the pointer. This confirms the design from the plan and means the live preview spec can consume watermarks without needing to track undo state separately.

### Next action

Continue to the next task in Phase 5, or begin Phase 6 if all Phase 5 tasks are complete.
