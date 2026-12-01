---
id: wf-5.5-2
title: Simplify WordPressProvider to implement the tools-only interface
phase: 5.5
status: passed
complexity: 1hr
dependencies: [wf-5.5-1]
validations: [type-check]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

## Context

After wf-5.5-1 redefines `CmsContextValue` as a pure tools-only interface, `WordPressProvider` needs to be rewritten to match. The current implementation holds mutable state for content search (keyed state map, debounce timers) and oEmbed (preview, loading, error, debounce timer). All of that state management is being moved to field-level hooks.

## What to build

Rewrite `src/contexts/WordPressProvider.tsx` to remove all mutable per-field state while keeping the resource management and availability detection.

### Remove

- `searchStates` (`useState<Record<string, ContentSearchState>>`) — moved to `useContentSearch` hook
- `searchTimersRef` (`useRef<Record<string, ReturnType<typeof setTimeout>>>`) — moved to `useContentSearch` hook
- `oEmbedPreview`, `oEmbedLoading`, `oEmbedError` state — moved to `useOEmbedPreview` hook
- `oEmbedTimerRef` — moved to `useOEmbedPreview` hook
- `fetchOEmbedPreview` callback — moved to `useOEmbedPreview` hook
- The `contentSearch: ContentSearchEngine` object (entire keyed engine)
- The `oEmbed: OEmbedHook` object
- The `mediaLibrary: MediaLibraryHook` wrapper object
- The `richTextEditor: RichTextEditorHook` wrapper object
- Cleanup effects for search timers and oEmbed timer

### Keep

- `mediaFrameRef` for wp.media singleton frame lifecycle (resource management, not state)
- Polling effect for `wp.media` and `wp.editor` availability (`wpMediaAvailable`, `wpEditorAvailable`)
- Media frame cleanup on unmount
- The `openMediaPicker` function with existing frame creation/select/close logic
- The `cmsData` prop parsing

### Add/expose

- `apiFetch: (path: string) => Promise<unknown>` — thin wrapper: `window.wp!.apiFetch!({ path })`
- `openMediaPicker` — existing logic, unwrapped from `MediaLibraryHook`
- `editor: { initialize, remove, getContent }` — existing wrappers, unwrapped from `RichTextEditorHook`
- `capabilities: cmsData.capabilities`
- `available: { media: wpMediaAvailable && cmsData.capabilities.upload_files, editor: wpEditorAvailable }`

### Referential stability

The context value should be referentially stable since all members are either static objects or `useCallback`-wrapped functions with stable dependencies. Use `useMemo` for the final `contextValue` with dependencies on `wpMediaAvailable`, `wpEditorAvailable`, and `cmsData.capabilities`. The `apiFetch` function should be wrapped in `useCallback` with no dependencies (it's a pure pass-through). The `openMediaPicker` function uses `mediaFrameRef` (ref, stable) and `cmsData` (prop, stable per mount).

### Files to examine

- `src/contexts/WordPressProvider.tsx` — current implementation (lines 101-332)
- `src/contexts/CmsContext.tsx` — new `CmsContextValue` interface (after wf-5.5-1)

### Patterns to follow

- The `openMediaPicker` function already exists as `mediaLibrary.openPicker` — extract it from the `MediaLibraryHook` wrapper
- The `editor` functions already exist as `richTextEditor.initialize/remove/getContent` — extract from wrapper
- Use `useCallback` for functions that go into the context value

### Testing considerations

- `npm run type-check` should pass for WordPressProvider itself (it now matches the new interface)
- Consumer type errors (fields, test files) are expected and fixed in subsequent tasks
- Existing `WordPressProvider.test.tsx` will have failures — updated in wf-5.5-6
