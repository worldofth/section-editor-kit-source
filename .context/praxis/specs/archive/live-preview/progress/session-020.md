## Session 20 - 2026-03-10T00:00:00Z

### Task: lp-6-1 - Detect accordion open and send scroll message
**Status**: passed
**Complexity**: 1hr

### What was done

Implemented scroll-to-section detection so that when a user opens a section accordion in the editor, the preview iframe scrolls to the corresponding section. The approach introduces a `PreviewScrollContext` that provides a `scrollToSection` callback, populated in `App.tsx` with a function that sends a `wce:scroll` postMessage via `previewRef.current.sendMessage()`. This avoids prop drilling from AppContent through multiple component layers down to ComponentList.

In `src/components/ComponentList.tsx`, a `prevExpandedRef` tracks the previous set of expanded accordion values. A `useEffect` compares current and previous expanded values to detect when exactly one new section has been expanded, and calls `scrollToSection` with that section's UUID. The detection logic handles several edge cases: collapsing a section does not trigger scroll, bulk "Expand All" operations skip scroll since the user's intent is to see all sections rather than navigate to a specific one, and nested ComponentList instances (where `path.length > 0`) do not send scroll messages since sub-sections lack their own preview templates.

Newly added sections also trigger scrolling because the existing auto-expand effect adds them to `expandedValues`, which the new detection effect picks up as a single new expansion.

Files changed:
- `src/contexts/PreviewScrollContext.tsx` (new): minimal React context providing a `scrollToSection(sectionId: string)` function with a noop default
- `src/App.tsx`: imports PreviewScrollProvider and wraps the editor content, providing the scrollToSection callback that delegates to `previewRef.current.sendMessage()`
- `src/components/ComponentList.tsx`: imports `usePreviewScroll`, adds `prevExpandedRef` for tracking, adds useEffect for single-expansion detection
- `src/components/ComponentList.test.tsx`: adds 7 new tests in a "Preview scroll messages" describe block covering single expand, collapse, expand-all, nested list, and new-section scenarios

### Decisions Made

- Chose a React context over prop drilling because scrollToSection needs to reach ComponentList which is several layers below AppContent, and passing it through intermediate components that have no use for it would add unnecessary coupling.
- Used a `prevExpandedRef` comparison pattern rather than hooking into the accordion's `onValueChange` directly because the accordion callback fires for all changes including collapse and bulk expand, and distinguishing these cases is cleaner with a ref-based diff in an effect.
- Root-level-only scroll restriction (path.length === 0) is intentional because nested ComponentList instances represent sub-sections within a section, and the preview iframe only renders top-level section templates.

### Validations
- Type-check: PASS
- Tests: PASS (85 files, 1272 tests total, 7 new)
- Browser: PASS (full postMessage chain verified: accordion expand -> useEffect -> scrollToSection -> sendMessage -> iframe postMessage -> preview.ts handler)

### Issues encountered and fixed
None. Implementation was straightforward and matched the planned approach.

### Learnings
- The existing auto-expand effect for newly added sections naturally integrates with the scroll detection: since auto-expand adds the new section's UUID to expandedValues, the scroll effect picks it up as a single expansion and sends the scroll message without any additional wiring.
- The `wce:scroll` message type integrates with the existing `queuedScrollTarget` and `flushQueuedScroll` pattern in preview.ts (implemented during lp-4-2), so scroll timing with in-flight renders was already handled, which is why lp-6-2 was previously superseded.

### Next action
- Phase 6 is now complete (lp-6-1 passed, lp-6-2 was already superseded). Proceed to Phase 7 (Integration Testing and Polish), starting with lp-7-1 for end-to-end browser tests.

---
