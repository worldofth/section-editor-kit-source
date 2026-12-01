## Session 19 - 2026-03-10T00:00:00Z

### Task: lp-5-7 - Fix navigation prevention in preview iframe
**Status**: passed
**Complexity**: 1hr

### What was done

Replaced the `addEventListener('beforeunload', ...)` approach in `src/preview/preview.ts` with the direct `window.onbeforeunload` property assignment pattern. The previous implementation used `event.preventDefault()` inside an event listener, which is unreliable across browsers and navigation vectors. The new approach sets `window.onbeforeunload = function () { return false }`, which is the standard browser pattern that uniformly blocks all navigation vectors: link clicks, form submissions, and programmatic `window.location` assignments.

The `handleBeforeUnload` function was removed entirely. Initialization now assigns `window.onbeforeunload` directly, and cleanup sets it back to `null` instead of calling `removeEventListener`.

Tests in `src/preview/preview.test.ts` were updated to match the new approach. Instead of dispatching a `beforeunload` event and asserting that `preventDefault` was called, the tests now directly verify that `window.onbeforeunload` is a function returning `false` after initialization, and that it is set to `null` after cleanup. This is a net reduction in test code (from event dispatch + spy assertion to simple property checks) while providing more direct coverage of the actual mechanism.

Files changed:
- `src/preview/preview.ts` -- replaced event listener with direct `onbeforeunload` assignment
- `src/preview/preview.test.ts` -- updated navigation prevention tests to assert property assignment

### Decisions Made

Chose the direct property assignment (`window.onbeforeunload = fn`) over the event listener (`addEventListener`) because the property assignment is the only mechanism that reliably triggers the browser's built-in navigation confirmation dialog. The `addEventListener` approach with `event.preventDefault()` has inconsistent support across browser engines and does not cover all navigation vectors uniformly.

### Validations
- Type-check: PASS
- Tests: PASS (85 files, 1257 tests)

### Issues encountered and fixed
None. This was a straightforward replacement with a well-understood browser API pattern.

### Next action
Task lp-5-6 (section topology management) is the remaining Phase 5 work. Task lp-7-1 (end-to-end browser tests) depends on both lp-5-6 and lp-5-7, so lp-5-7 being complete unblocks it from one dependency.

---
