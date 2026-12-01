## Session 21 - 2026-03-12T23:59:00Z

### Task: sf-7-3 - Implement triggersPreviewRefresh handling
**Status**: passed
**Complexity**: 1hr

### What was done

Implemented the `triggersPreviewRefresh` config flag for the live preview system. When a top-level field is marked with `triggersPreviewRefresh: true` in the YAML config, changing that field now triggers a full iframe reload via `PreviewPanel.reload()` rather than the normal targeted fragment update message. This distinction matters because certain fields (like page title or layout mode) affect the entire rendered page and cannot be patched incrementally.

The `PreviewPanelHandle` interface in `src/components/PreviewPanel.tsx` gained a `reload()` method. The implementation increments a counter that re-triggers the iframe load effect, using a `sectionsRef` to ensure it always sends the current section data on reload rather than stale closure-captured values.

The core logic lives in `src/hooks/usePreview.ts`, where the `sendUpdate` function now consults a `refreshFieldHandles` ref built from `useConfig()` to determine which field handles have `triggersPreviewRefresh: true`. Before processing dirty sections for fragment updates, it checks whether any dirty path matches a refresh field handle. If so, it calls `previewRef.current?.reload()` and advances the watermark immediately, skipping the normal `sendMessage()` path. The existing debounce mechanism applies uniformly to both code paths, so rapid changes to a refresh field only trigger one reload after the debounce window. When both a refresh field and a normal section field change in the same batch, the full reload takes precedence since it re-renders everything anyway.

Five new tests were added in `src/hooks/usePreview.test.ts` within a dedicated `triggersPreviewRefresh` describe block: reload instead of sendMessage when a refresh field changes, fragment update for normal fields, debounce of reload, mixed batch preferring reload over fragment update, and status transitioning to rendering after reload.

Files changed:
- `src/components/PreviewPanel.tsx` (20 lines changed) -- added `reload()` to handle interface and implementation
- `src/hooks/usePreview.ts` (32 lines changed) -- added config lookup, refresh field set, and reload-vs-sendMessage branching
- `src/hooks/usePreview.test.ts` (139 lines added) -- five new tests covering all triggersPreviewRefresh scenarios

### Decisions Made

The reload approach uses a counter increment to re-trigger the existing load effect rather than introducing a separate reload mechanism. This reuses the established initialization path, ensuring the iframe receives complete section data on reload through the same code that handles initial load. The `sectionsRef` pattern avoids stale closures that would otherwise send outdated data.

The refresh field set is built once from config and stored in a ref rather than recomputed on every `sendUpdate` call. Since the config is static for a given page type, this avoids unnecessary iteration.

When a batch contains both refresh fields and normal section changes, the full reload takes precedence. This is correct because a reload re-renders the entire page including all sections, making a targeted fragment update redundant.

### Validations
- Type-check: PASS
- Tests: PASS (1385 tests across 87 test files)

### Learnings

This task completes Phase 7 (Live Preview). The three-task phase progressed cleanly from feature flag (sf-7-1) through dirty tracking for multiple sections fields (sf-7-2) to the triggersPreviewRefresh mechanism here. The preview system now supports the full range of update strategies: debounced fragment updates for section field changes and full iframe reloads for fields that affect global page rendering.

### Next action

Phase 7 is complete. The next phases are Phase 8 (WordPress PHP) and Phase 9 (Dev Harness & Config Migration), which can partially proceed in parallel since sf-9-1 and sf-9-4 only depend on sf-5-3.

---
