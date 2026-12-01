## Session 14 - 2026-03-10T00:00:00Z

### Task: lp-5-2 - Create usePreview hook for debounce and update orchestration
**Status**: passed
**Complexity**: 2hr

### What was done

Created `src/hooks/usePreview.ts`, a hook that encapsulates the entire live update pipeline between the editor state and the preview iframe. The hook accepts a ref to `PreviewPanelHandle` and an optional `previewDebounce` value (defaulting to 500ms), and returns a `{ status, error }` tuple where status cycles through `'idle' | 'debouncing' | 'rendering' | 'error'`.

The core mechanism uses a `lastPreviewPointerRef` watermark that initializes when the iframe posts its first `wce:ready` message. On each change to `sections` (after readiness), the hook starts or resets a debounce timer. When the timer fires, it calls `getDirtySectionsSince()` from `useHistory()` with the stored watermark to identify which sections have changed. For each dirty section it extracts `id`, `templatePath`, `handle`, and `values`, constructs a `PreviewUpdateMessage`, and dispatches it through the preview ref's `sendMessage` method rather than calling `iframe.contentWindow.postMessage()` directly, since `PreviewPanel` already encapsulates postMessage with the correct origin.

The hook listens for `wce:status` messages from the iframe. On `ready`, it advances the watermark to the current undo/redo pointer so the next cycle only picks up genuinely new changes. On `error`, it leaves the watermark unchanged so the next debounce cycle retries the same dirty sections.

Created `src/hooks/usePreview.test.ts` with 15 test cases covering debounce behaviour (timer start, reset on rapid changes, cleanup on unmount), dirty section detection and message construction, watermark advancement on success, watermark preservation on error, and the full idle-debouncing-rendering-idle status lifecycle.

### Decisions Made

- Used `PreviewPanelHandle.sendMessage()` rather than direct `postMessage` because the PreviewPanel component already manages origin validation and iframe readiness. Coupling directly to the iframe's contentWindow would bypass those guarantees and create a second source of truth for origin handling.
- Watermark-based dirty tracking (via `getDirtySectionsSince` from lp-5-1) means the hook never needs to diff sections itself. It delegates entirely to the history layer, which already knows exactly which sections were touched between any two undo/redo pointers.
- The `error` status preserves the previous watermark intentionally. This creates an automatic retry semantic: the next debounce will re-detect the same dirty sections and attempt to send them again, without any explicit retry logic.

### Validations
- Type-check: PASS
- Tests: PASS (15/15 passing)

### Issues encountered and fixed

No issues encountered. The hook built cleanly on top of the `getDirtySectionsSince` infrastructure from lp-5-1 and the `PreviewPanelHandle` interface from lp-2-2.

### Learnings

- The watermark pattern established in lp-5-1 pays off here: the hook's debounce logic stays simple because all the complexity of determining "what changed" lives in the history layer. The hook is purely orchestration.
- The status state machine (`idle -> debouncing -> rendering -> idle` or `-> error`) maps naturally to the async lifecycle of postMessage round-trips and could be surfaced in UI later for loading indicators.

### Next action

- lp-5-3: Implement initial preview load via full-page POST, which will use this hook to trigger the first iframe load and then hand off to debounced fragment updates.

---
