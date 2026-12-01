## Session 26 - 2026-02-27T11:00:00Z

### Task: wf-5.5-1 - Redefine CmsContextValue as a pure tools-only interface
**Status**: passed
**Complexity**: 1hr

### What was done

Rewrote the `CmsContextValue` interface in `src/contexts/CmsContext.tsx` from a collection of stateful hook references to a pure tools-only interface. The previous interface exposed four hook objects (`mediaLibrary: MediaLibraryHook`, `contentSearch: ContentSearchEngine`, `oEmbed: OEmbedHook`, `richTextEditor: RichTextEditorHook`) plus `capabilities`. The new interface exposes five stateless members: `apiFetch` for generic REST calls, `openMediaPicker` as a promise-based media picker, `editor` with stateless `initialize`/`remove`/`getContent` methods, `capabilities` for static permission flags, and `available` with boolean feature flags for `media` and `editor`.

Six hook-specific interfaces were removed: `MediaLibraryHook`, `ContentSearchHook`, `ContentSearchState`, `ContentSearchEngine`, `OEmbedHook`, and `RichTextEditorHook`. Four convenience hooks that depended on them were also removed: `useMediaLibrary()`, `useContentSearch()`, `useOEmbed()`, and `useRichTextEditor()`. All data model interfaces (`MediaPickerConfig`, `MediaAttachment`, `ImageAttachment`, `SearchOptions`, `SearchResult`, `OEmbedResult`, `RichTextSettings`, `CmsCapabilities`, `CmsData`) were preserved since they describe shapes, not behavior. The core `useCms()` and `useCmsCapabilities()` hooks remain as the only context accessors.

The import line was simplified from `createContext, useContext, useId, useEffect, useMemo, useRef` down to `createContext, useContext`, reflecting the removal of all React state management from the context module. The net change was 12 insertions against 80 deletions.

### Decisions Made

The interface was designed to be completely stateless at the context boundary. State management (loading indicators, search result caching, error tracking) will now live in the field components themselves or in lightweight local hooks, rather than being threaded through the provider. This is the foundational decision of the Phase 5.5 refactor: providers supply tools, consumers manage their own state.

The `contentSearch` engine was not replaced with a single method on the context because the task brief specified `apiFetch` as the generic escape hatch. Field components that need search will call `apiFetch` directly and manage results locally. This eliminates the keyed-instance complexity that was added in session 25 (task wf-5-6) to solve cross-consumer state leaks, since there is no shared state to leak.

### Validations

Type-check: FAIL (expected). `CmsContext.tsx` itself has zero type errors. All 80+ errors are in downstream consumers (WordPressProvider, DevCmsProvider, TestCmsProvider, field components, test files) that still reference the removed interfaces. These will be resolved by subsequent tasks wf-5.5-2 through wf-5.5-8.

### Learnings

This task is intentionally breaking. The Phase 5.5 plan sequences tasks so that the interface definition changes first, then each consumer file is updated to match. Type errors in consumer files serve as a checklist for remaining work, not as a signal of failure. The task's own validation scope was limited to type-check, and the errors are entirely outside the changed file.

### Next action

Task wf-5.5-2 should rewrite `WordPressProvider` to implement the new tools-only `CmsContextValue` interface, replacing the four hook factory methods with `apiFetch`, `openMediaPicker`, `editor`, and `available`.

---
