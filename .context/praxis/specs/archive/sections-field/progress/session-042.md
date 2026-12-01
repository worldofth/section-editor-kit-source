## Session 42 - 2026-03-13T23:00:00Z

### Task: sf-12-5 - Fix loading pulse that never stops after preview update
**Status**: passed
**Complexity**: 1hr

### What was done

Fixed a stuck loading pulse in the preview panel caused by three interacting issues in `src/hooks/usePreview.ts`. The debounce effect was re-triggering on every user edit because `sendUpdate` (a `useCallback`) was in its dependency array and `sendUpdate` depended on `pointer`, which changes with each edit. This caused the effect to overwrite `'rendering'` status back to `'debouncing'`, making the pulse animation loop indefinitely. The fix stores `sendUpdate` in a `sendUpdateRef` so the debounce effect's timer callback reads from the ref at invocation time, removing `sendUpdate` from the dependency array entirely.

A second fix adds a 10-second rendering safety timeout. If the iframe never posts `wce:status ready` (for example, the preview script fails to load or the message listener is missing), status previously stayed `'rendering'` forever. The timeout resets status to `'idle'` and is cleared on any successful status transition.

The third fix adds a `statusRef` that tracks the current status synchronously. The debounce effect now checks `statusRef.current` before setting `'debouncing'`, skipping the transition when the preview is already in `'rendering'` state.

Test coverage was added in `src/hooks/usePreview.test.ts` with 6 new tests across two describe blocks covering rendering timeout behaviour and the full status lifecycle, including the scenario where rapid edits during rendering no longer regress status.

Files changed:
- `src/hooks/usePreview.ts` (87 lines changed) -- ref-based sendUpdate stabilization, rendering timeout, statusRef guard
- `src/hooks/usePreview.test.ts` (136 lines added) -- 6 new tests in "rendering timeout" and "status lifecycle" describe blocks

### Decisions Made
- Used a ref (`sendUpdateRef`) rather than restructuring the debounce effect's dependencies, because this preserves the existing effect structure while surgically removing the problematic dependency. The alternative of splitting into multiple effects would have been more invasive.
- Chose a 10-second timeout for the rendering safety net rather than a shorter value, because legitimate full-page reloads can take several seconds on slow connections, and the timeout is only a fallback for genuinely broken iframe communication.
- Added `statusRef` as a synchronous mirror of the `status` state rather than passing status as a dependency to the debounce effect, because adding `status` to the dependency array would cause the debounce timer to reset on every status change, which is worse than the original problem.

### Validations
- Type-check: PASS
- Tests: PASS (1439 tests, 88 files)
- Browser: PASS (4/4 checkpoints -- fragment update, full reload, no persistent pulse)

### Learnings
- Pattern discovered: When a `useCallback` appears in an effect dependency array and one of its own dependencies changes frequently (like `pointer`), it creates a hidden cascade where the effect re-runs far more often than intended. Storing the callback in a ref and reading from it inside the timer callback breaks this cascade cleanly.
- Gotcha found: React state updates inside debounce callbacks can silently overwrite status transitions that happened between the debounce being scheduled and the debounce firing. A synchronous ref mirror (`statusRef`) provides a reliable guard.
- Integration point: The rendering timeout interacts with the iframe message listener for `wce:status ready`. The timeout must be cleared when a successful message arrives to avoid a race where the timeout fires just after the iframe reports ready.

### Next action
- sf-12-6 is the final task in Phase 12: browser test for live preview with tabs (fragments and full reload). This task unblocks it.

---
