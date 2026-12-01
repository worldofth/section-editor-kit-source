## Session 13 - 2026-03-10T12:00:00Z

### Task: lp-5-1 - Extend getDirtySectionsSince for bidirectional watermark tracking
**Status**: passed
**Complexity**: 2hr

### What was done

Extended `getDirtySectionsSince` in `src/lib/historyManager.ts` to handle bidirectional watermark movement. The previous implementation only scanned forward (entries between `watermark+1` and `pointer`) and returned an empty set whenever `watermark >= pointer`. This was correct for the edit-only case but broke down when undo operations moved the pointer backward past the watermark, since the undone entries' sections still need re-rendering in the preview.

The new implementation distinguishes three cases. When `pointer > watermark` (forward), it scans entries from `watermark+1` through `pointer`, same as before. When `pointer < watermark` (backward, i.e., after undos), it scans entries from `pointer+1` through `watermark`, collecting sections from the undone entries that need to revert in the preview. When `pointer === watermark`, it returns an empty set since nothing has changed.

A ring buffer eviction guard was added: if any index in the computed scan range falls outside `[0, entries.length)`, the watermark is considered stale (entries have been evicted from the ring buffer) and the function falls back to collecting all section indices from all remaining entries. This ensures correctness even when `maxEntries` has caused older entries to be discarded.

The test file at `src/lib/historyManager.test.ts` received 8 new test cases (151 lines added) covering backward scan after undo, mixed edit/undo/redo/edit sequences, coalesced entry tracking through undo/redo cycles, ring buffer eviction with stale watermarks, and the equal-watermark empty-set case. The existing test that previously asserted "watermark >= pointer returns empty" was updated to only assert the equal case, since the greater-than scenario now correctly returns dirty sections.

### Decisions Made

The backward case scans entries from `pointer+1` through `watermark` rather than trying to diff against some saved state. This is the right choice because those entries represent the undone mutations whose visual effects need to be reversed in the preview; the preview consumer does not distinguish "apply forward" from "revert backward" -- it just needs to know which sections are stale.

The eviction guard collects all sections rather than throwing or returning empty. Returning empty would silently miss stale sections, and throwing would crash the preview pipeline. Collecting everything is a safe over-approximation that triggers a full re-render, which is the correct fallback when provenance information has been lost.

### Validations
- Type-check: PASS
- Tests: PASS (44 tests total, 8 new)

### Issues encountered and fixed
None. The implementation was straightforward and all tests passed on first run.

### Learnings

The `getDirtySectionsSince` function is the bridge between the undo/redo history and the live preview pipeline. Its watermark-based design means the preview consumer does not need to understand Immer patches or history internals; it simply stores the pointer value after each preview render and asks "what changed since then?" This clean separation will simplify the `usePreview` hook in lp-5-2.

### Next action
Proceed with lp-5-2, which creates the `usePreview` hook for debounce and update orchestration. That hook will call `getDirtySectionsSince` with its stored watermark to determine which sections to send for fragment rendering.

---
